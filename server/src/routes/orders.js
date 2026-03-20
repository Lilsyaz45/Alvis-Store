import express from 'express'
import db from '../config/database.js'
import { Order } from '../models/Order.js'
import { Product } from '../models/Product.js'
import { generateQR, generateQRWithErrorHandling } from '../services/payway.js'
import { validate, schemas } from '../middleware/validation.js'

const router = express.Router()

/**
 * POST /api/orders
 * Creates an order with one or more items
 * Supports both single-item (legacy) and multi-item checkout
 * Uses database transaction to ensure atomicity
 */
router.post('/', validate(schemas.createOrder), async (req, res) => {
  const { productId, size, quantity, items, customerName, customerEmail, customerPhone, customerAddress, type } = req.body

  try {
    // Support both single-item (legacy) and multi-item formats
    const orderItems = items || (productId ? [{ productId, size, quantity }] : [])

    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({ ok: false, error: 'No items provided' })
    }

    // Validate all items exist and have sufficient stock
    const validationErrors = []
    let totalAmount = 0

    for (const item of orderItems) {
      const { productId: pId, size: pSize, quantity: pQty } = item

      const product = Product.getById(pId)
      if (!product) {
        validationErrors.push({
          productId: pId,
          error: 'Product not found'
        })
        continue
      }

      if (!Product.checkStock(pId, pSize, pQty)) {
        validationErrors.push({
          productId: pId,
          size: pSize,
          requestedQuantity: pQty,
          error: `Insufficient stock for size ${pSize}`
        })
        continue
      }

      totalAmount += product.price * pQty
    }

    if (validationErrors.length > 0) {
      return res.status(400).json({
        ok: false,
        error: 'insufficient_stock',
        details: validationErrors
      })
    }

    // Create order with transaction to ensure atomicity
    // Add random suffix to ensure uniqueness even with rapid requests
    const orderId = `ALVIS-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    let orderDbId = null

    const createOrderTransaction = db.transaction(() => {
      // Create order records for each item
      for (const item of orderItems) {
        const { productId: pId, size: pSize, quantity: pQty } = item
        const product = Product.getById(pId)
        const itemTotal = product.price * pQty

        orderDbId = Order.create({
          orderId,
          productId: pId,
          size: pSize,
          quantity: pQty,
          totalAmount: itemTotal,
          customerName,
          customerEmail,
          customerPhone,
          customerAddress,
          type
        })

        // Deduct stock
        const success = Product.updateStock(pId, pSize, pQty)
        if (!success) {
          throw new Error(`Failed to deduct stock for product ${pId} size ${pSize}`)
        }
      }

      return orderDbId
    })

    try {
      createOrderTransaction()
    } catch (error) {
      console.error('❌ Transaction failed:', error)
      return res.status(500).json({
        ok: false,
        error: 'order_creation_failed',
        message: error.message
      })
    }

    // Generate QR code for payment
    const qrData = await generateQRWithErrorHandling({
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
      amount: totalAmount,
      itemCount: orderItems.length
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
