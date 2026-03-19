import express from 'express'
import { Order } from '../models/Order.js'
import { Product } from '../models/Product.js'
import { sendToTelegram } from '../services/telegram.js'

const router = express.Router()

router.post('/callback', async (req, res) => {
  console.log('\n🔔 Payment callback received')
  console.log('Data:', req.body)
  
  const { tran_id, status } = req.body
  
  if (status === '0') {
    try {
      const order = Order.getByOrderId(tran_id)
      
      if (!order) {
        console.error('❌ Order not found:', tran_id)
        return res.json({ ok: false, error: 'Order not found' })
      }

      Order.updatePaymentStatus(tran_id, 'paid', tran_id)
      
      const success = Product.updateStock(order.product_id, order.size, order.quantity)
      if (success) {
        Order.updateStatus(tran_id, 'confirmed')
        console.log(`✅ Stock updated: Size ${order.size} decreased by ${order.quantity}`)
      }

      const product = Product.getById(order.product_id)
      const invoiceText = `
🎉 *NEW ${order.type.toUpperCase()}*

📦 *Product:* ${product.name} - ${product.color}
👕 *Size:* ${order.size}
💰 *Price:* $${product.price.toFixed(2)}
🔢 *Quantity:* ${order.quantity}
💵 *Total:* $${order.total_amount.toFixed(2)}

👤 *Customer:*
Name: ${order.customer_name}
Email: ${order.customer_email}
Phone: ${order.customer_phone}
${order.customer_address ? `Address: ${order.customer_address}` : ''}

🆔 *Order ID:* ${order.order_id}
✅ *Status:* PAID
      `.trim()

      await sendToTelegram(invoiceText)
      console.log('✅ Invoice sent to Telegram')
      
      res.json({ ok: true })
    } catch (error) {
      console.error('❌ Callback processing failed:', error.message)
      res.status(500).json({ ok: false, error: error.message })
    }
  } else {
    res.json({ ok: true })
  }
})

router.get('/status/:orderId', (req, res) => {
  try {
    const order = Order.getByOrderId(req.params.orderId)
    if (!order) {
      return res.status(404).json({ ok: false, error: 'Order not found' })
    }
    res.json({ 
      ok: true, 
      paid: order.payment_status === 'paid',
      status: order.status 
    })
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message })
  }
})

router.post('/manual-confirm', async (req, res) => {
  console.log('\n✅ Manual payment confirmation (TEST MODE)')
  
  const { orderId } = req.body
  
  if (!orderId) {
    return res.status(400).json({ ok: false, error: 'Missing orderId' })
  }

  try {
    const order = Order.getByOrderId(orderId)
    
    if (!order) {
      return res.status(404).json({ ok: false, error: 'Order not found' })
    }

    if (order.payment_status === 'paid') {
      return res.json({ ok: true, message: 'Already paid' })
    }

    Order.updatePaymentStatus(orderId, 'paid', orderId)
    
    const success = Product.updateStock(order.product_id, order.size, order.quantity)
    if (success) {
      Order.updateStatus(orderId, 'confirmed')
      console.log(`✅ Stock updated: Size ${order.size} decreased by ${order.quantity}`)
    }

    const product = Product.getById(order.product_id)
    const invoiceText = `
🎉 *NEW ${order.type.toUpperCase()}*

📦 *Product:* ${product.name} - ${product.color}
👕 *Size:* ${order.size}
💰 *Price:* $${product.price.toFixed(2)}
🔢 *Quantity:* ${order.quantity}
💵 *Total:* $${order.total_amount.toFixed(2)}

👤 *Customer:*
Name: ${order.customer_name}
Email: ${order.customer_email}
Phone: ${order.customer_phone}
${order.customer_address ? `Address: ${order.customer_address}` : ''}

🆔 *Order ID:* ${order.order_id}
✅ *Status:* PAID (TEST MODE)
    `.trim()

    await sendToTelegram(invoiceText)
    console.log('✅ Invoice sent to Telegram\n')
    
    res.json({ ok: true })
  } catch (error) {
    console.error('❌ Failed to confirm payment\n')
    res.status(500).json({ ok: false, error: error.message })
  }
})

export default router
