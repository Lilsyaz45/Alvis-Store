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
      const orderResult = Order.getByOrderId(tran_id)
      
      if (!orderResult) {
        console.error('❌ Order not found:', tran_id)
        return res.json({ ok: false, error: 'Order not found' })
      }

      // Handle both single order and array of orders
      const orderList = Array.isArray(orderResult) ? orderResult : [orderResult]
      const firstOrder = orderList[0]

      Order.updatePaymentStatus(tran_id, 'paid', tran_id)
      Order.updateStatus(tran_id, 'confirmed')
      
      // Note: Stock was already deducted during order creation
      // We don't deduct stock again here to avoid double-deduction

      // Build invoice text with all items
      let invoiceText = `🎉 *NEW ${firstOrder.type.toUpperCase()}*\n\n`
      
      let totalAmount = 0
      for (const order of orderList) {
        const product = Product.getById(order.product_id)
        invoiceText += `📦 *Product:* ${product.name} - ${product.color}\n`
        invoiceText += `👕 *Size:* ${order.size}\n`
        invoiceText += `💰 *Price:* $${product.price.toFixed(2)}\n`
        invoiceText += `🔢 *Quantity:* ${order.quantity}\n`
        invoiceText += `💵 *Subtotal:* $${order.total_amount.toFixed(2)}\n\n`
        totalAmount += order.total_amount
      }

      invoiceText += `💵 *TOTAL:* $${totalAmount.toFixed(2)}\n\n`
      invoiceText += `👤 *Customer:*\n`
      invoiceText += `Name: ${firstOrder.customer_name}\n`
      invoiceText += `Email: ${firstOrder.customer_email}\n`
      invoiceText += `Phone: ${firstOrder.customer_phone}\n`
      if (firstOrder.customer_address) {
        invoiceText += `Address: ${firstOrder.customer_address}\n`
      }
      invoiceText += `\n🆔 *Order ID:* ${firstOrder.order_id}\n`
      invoiceText += `✅ *Status:* PAID`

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
    
    // Handle both single and array results
    const firstOrder = Array.isArray(order) ? order[0] : order
    
    res.json({ 
      ok: true, 
      paid: firstOrder.payment_status === 'paid',
      status: firstOrder.status 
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
    // Get all order items with this orderId (multi-item support)
    const orderResult = Order.getByOrderId(orderId)
    
    if (!orderResult) {
      return res.status(404).json({ ok: false, error: 'Order not found' })
    }

    // Handle both single order and array of orders
    const orderList = Array.isArray(orderResult) ? orderResult : [orderResult]
    const firstOrder = orderList[0]

    if (firstOrder.payment_status === 'paid') {
      return res.json({ ok: true, message: 'Already paid' })
    }

    Order.updatePaymentStatus(orderId, 'paid', orderId)
    Order.updateStatus(orderId, 'confirmed')
    
    // Note: Stock was already deducted during order creation
    // We don't deduct stock again here to avoid double-deduction

    // Build invoice text with all items
    let invoiceText = `🎉 *NEW ${firstOrder.type.toUpperCase()}*\n\n`
    
    let totalAmount = 0
    for (const order of orderList) {
      const product = Product.getById(order.product_id)
      invoiceText += `📦 *Product:* ${product.name} - ${product.color}\n`
      invoiceText += `👕 *Size:* ${order.size}\n`
      invoiceText += `💰 *Price:* $${product.price.toFixed(2)}\n`
      invoiceText += `🔢 *Quantity:* ${order.quantity}\n`
      invoiceText += `💵 *Subtotal:* $${order.total_amount.toFixed(2)}\n\n`
      totalAmount += order.total_amount
    }

    invoiceText += `💵 *TOTAL:* $${totalAmount.toFixed(2)}\n\n`
    invoiceText += `👤 *Customer:*\n`
    invoiceText += `Name: ${firstOrder.customer_name}\n`
    invoiceText += `Email: ${firstOrder.customer_email}\n`
    invoiceText += `Phone: ${firstOrder.customer_phone}\n`
    if (firstOrder.customer_address) {
      invoiceText += `Address: ${firstOrder.customer_address}\n`
    }
    invoiceText += `\n🆔 *Order ID:* ${firstOrder.order_id}\n`
    invoiceText += `✅ *Status:* PAID (TEST MODE)`

    await sendToTelegram(invoiceText)
    console.log('✅ Invoice sent to Telegram\n')
    
    res.json({ ok: true })
  } catch (error) {
    console.error('❌ Failed to confirm payment:', error)
    res.status(500).json({ ok: false, error: error.message })
  }
})

export default router
