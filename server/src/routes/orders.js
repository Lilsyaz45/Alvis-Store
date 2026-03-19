import express from 'express'
import { Order } from '../models/Order.js'
import { Product } from '../models/Product.js'
import { generateQR } from '../services/payway.js'
import { validate, schemas } from '../middleware/validation.js'

const router = express.Router()

router.post('/', validate(schemas.createOrder), async (req, res) => {
  const { productId, size, quantity, customerName, customerEmail, customerPhone, customerAddress, type } = req.body

  try {
    const product = Product.getById(productId)
    if (!product) {
      return res.status(404).json({ ok: false, error: 'Product not found' })
    }

    if (!Product.checkStock(productId, size, quantity)) {
      return res.status(400).json({ ok: false, error: `Insufficient stock for size ${size}` })
    }

    const totalAmount = product.price * quantity
    const orderId = `ALVIS-${Date.now()}`

    const orderDbId = Order.create({
      orderId,
      productId,
      size,
      quantity,
      totalAmount,
      customerName,
      customerEmail,
      customerPhone,
      customerAddress,
      type
    })

    const qrData = await generateQR({
      orderId,
      amount: totalAmount,
      customerName,
      customerEmail,
      customerPhone,
      callbackUrl: `${req.protocol}://${req.get('host')}/api/payment/callback`
    })

    res.json({
      ok: true,
      orderId,
      qrImage: qrData.qrImage,
      qrString: qrData.qrString,
      amount: totalAmount
    })
  } catch (error) {
    console.error('❌ Order creation failed:', error)
    res.status(500).json({ ok: false, error: error.message })
  }
})

router.get('/', (req, res) => {
  try {
    const orders = Order.getAll()
    res.json({ ok: true, orders })
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message })
  }
})

router.get('/:orderId', (req, res) => {
  try {
    const order = Order.getByOrderId(req.params.orderId)
    if (!order) {
      return res.status(404).json({ ok: false, error: 'Order not found' })
    }
    res.json({ ok: true, order })
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message })
  }
})

export default router
