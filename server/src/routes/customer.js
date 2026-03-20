import express from 'express'
import Joi from 'joi'
import db from '../config/database.js'
import { authenticateCustomer } from '../middleware/auth.js'
import { validate } from '../middleware/validation.js'

const router = express.Router()

// Validation schemas
const updateProfileSchema = Joi.object({
  name: Joi.string().min(1).max(100).optional(),
  email: Joi.string().email().optional()
})

const claimOrderSchema = Joi.object({
  orderId: Joi.string().required(),
  verificationCode: Joi.string().required()
})

// ============================================================================
// PHASE 4: Customer Profile Endpoints
// ============================================================================

/**
 * GET /api/customers/profile
 * Get authenticated customer's profile
 * Headers: Authorization: Bearer <token>
 * Response: { ok: true, customer: { id, email, name, createdAt, lastLogin } }
 */
router.get('/profile', authenticateCustomer, (req, res) => {
  try {
    const customerId = req.customer.customerId

    const customer = db.prepare(`
      SELECT id, email, name, created_at as createdAt, last_login as lastLogin
      FROM customers
      WHERE id = ?
    `).get(customerId)

    if (!customer) {
      return res.status(404).json({ ok: false, error: 'Customer not found' })
    }

    res.json({
      ok: true,
      customer
    })
  } catch (error) {
    console.error('Get profile error:', error)
    res.status(500).json({ ok: false, error: 'Failed to get profile' })
  }
})

/**
 * PUT /api/customers/profile
 * Update customer profile information
 * Headers: Authorization: Bearer <token>
 * Request: { name, email } (optional fields)
 * Response: { ok: true, customer: { ... } }
 */
router.put('/profile', authenticateCustomer, validate(updateProfileSchema), async (req, res) => {
  try {
    const customerId = req.customer.customerId
    const { name, email } = req.body

    // If email is being updated, check for duplicates
    if (email) {
      const existingCustomer = db.prepare(`
        SELECT id FROM customers WHERE email = ? AND id != ?
      `).get(email, customerId)

      if (existingCustomer) {
        return res.status(409).json({ ok: false, error: 'Email already in use' })
      }
    }

    // Build update query dynamically
    const updates = []
    const values = []

    if (name) {
      updates.push('name = ?')
      values.push(name)
    }

    if (email) {
      updates.push('email = ?')
      values.push(email)
    }

    if (updates.length === 0) {
      return res.status(400).json({ ok: false, error: 'No fields to update' })
    }

    updates.push('updated_at = CURRENT_TIMESTAMP')
    values.push(customerId)

    const query = `UPDATE customers SET ${updates.join(', ')} WHERE id = ?`
    db.prepare(query).run(...values)

    // Fetch updated customer
    const customer = db.prepare(`
      SELECT id, email, name, created_at as createdAt, last_login as lastLogin
      FROM customers
      WHERE id = ?
    `).get(customerId)

    res.json({
      ok: true,
      customer
    })
  } catch (error) {
    console.error('Update profile error:', error)
    res.status(500).json({ ok: false, error: 'Failed to update profile' })
  }
})

// ============================================================================
// PHASE 5: Order Endpoints
// ============================================================================

/**
 * GET /api/customers/orders
 * Get all orders for authenticated customer
 * Headers: Authorization: Bearer <token>
 * Query: ?page=1&limit=20&status=pending
 * Response: { ok: true, orders: [...], pagination: { page, limit, total } }
 */
router.get('/orders', authenticateCustomer, (req, res) => {
  try {
    const customerId = req.customer.customerId
    const page = Math.max(1, parseInt(req.query.page) || 1)
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20))
    const status = req.query.status

    // Build query with optional status filter
    let whereClause = 'WHERE customer_id = ?'
    const params = [customerId]

    if (status) {
      whereClause += ' AND status = ?'
      params.push(status)
    }

    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM orders ${whereClause}`
    const countResult = db.prepare(countQuery).get(...params)
    const total = countResult.total

    // Get paginated orders
    const offset = (page - 1) * limit
    const ordersQuery = `
      SELECT 
        id,
        order_id as orderId,
        total_amount as total,
        status,
        created_at as createdAt,
        updated_at as updatedAt
      FROM orders
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `
    const orders = db.prepare(ordersQuery).all(...params, limit, offset)

    res.json({
      ok: true,
      orders,
      pagination: {
        page,
        limit,
        total
      }
    })
  } catch (error) {
    console.error('Get orders error:', error)
    res.status(500).json({ ok: false, error: 'Failed to get orders' })
  }
})

/**
 * GET /api/customers/orders/:orderId
 * Get detailed order information
 * Headers: Authorization: Bearer <token>
 * Response: { ok: true, order: { id, items, status, statusHistory, shippingAddress, total } }
 */
router.get('/orders/:orderId', authenticateCustomer, (req, res) => {
  try {
    const customerId = req.customer.customerId
    const orderId = req.params.orderId

    // Get order and verify customer owns it
    const order = db.prepare(`
      SELECT 
        id,
        order_id as orderId,
        product_id as productId,
        size,
        quantity,
        total_amount as total,
        status,
        customer_name as customerName,
        customer_email as customerEmail,
        customer_phone as customerPhone,
        customer_address as shippingAddress,
        created_at as createdAt,
        updated_at as updatedAt
      FROM orders
      WHERE order_id = ? AND customer_id = ?
    `).get(orderId, customerId)

    if (!order) {
      return res.status(403).json({ ok: false, error: 'You don\'t have access to this order' })
    }

    // Get order status history
    const statusHistory = db.prepare(`
      SELECT 
        status,
        changed_at as changedAt,
        notes
      FROM order_status
      WHERE order_id = ?
      ORDER BY changed_at DESC
    `).all(order.id)

    // Get product details
    const product = db.prepare(`
      SELECT name, color, image
      FROM products
      WHERE id = ?
    `).get(order.productId)

    res.json({
      ok: true,
      order: {
        ...order,
        items: [
          {
            productId: order.productId,
            productName: product?.name,
            productColor: product?.color,
            productImage: product?.image,
            size: order.size,
            quantity: order.quantity
          }
        ],
        statusHistory
      }
    })
  } catch (error) {
    console.error('Get order details error:', error)
    res.status(500).json({ ok: false, error: 'Failed to get order details' })
  }
})

/**
 * POST /api/customers/orders/claim
 * Claim existing order by email verification
 * Headers: Authorization: Bearer <token>
 * Request: { orderId, verificationCode }
 * Response: { ok: true, order: { ... } }
 */
router.post('/orders/claim', authenticateCustomer, validate(claimOrderSchema), (req, res) => {
  try {
    const customerId = req.customer.customerId
    const { orderId, verificationCode } = req.body

    // Get the order
    const order = db.prepare(`
      SELECT id, order_id, customer_email, customer_id
      FROM orders
      WHERE order_id = ?
    `).get(orderId)

    if (!order) {
      return res.status(404).json({ ok: false, error: 'Order not found' })
    }

    // Check if order is already claimed
    if (order.customer_id) {
      return res.status(409).json({ ok: false, error: 'Order already claimed' })
    }

    // Get customer email
    const customer = db.prepare('SELECT email FROM customers WHERE id = ?').get(customerId)

    // Verify email matches (simple verification - in production, use proper verification code)
    if (customer.email !== order.customer_email) {
      return res.status(403).json({ ok: false, error: 'Email does not match order' })
    }

    // Link order to customer
    db.prepare('UPDATE orders SET customer_id = ? WHERE id = ?').run(customerId, order.id)

    // Fetch updated order
    const updatedOrder = db.prepare(`
      SELECT 
        id,
        order_id as orderId,
        total_amount as total,
        status,
        created_at as createdAt
      FROM orders
      WHERE id = ?
    `).get(order.id)

    res.json({
      ok: true,
      order: updatedOrder
    })
  } catch (error) {
    console.error('Claim order error:', error)
    res.status(500).json({ ok: false, error: 'Failed to claim order' })
  }
})

// ============================================================================
// PHASE 6: Invoice Endpoints
// ============================================================================

/**
 * GET /api/customers/invoices/:invoiceId
 * Get invoice details
 * Headers: Authorization: Bearer <token>
 * Response: { ok: true, invoice: { id, number, date, items, total, pdfPath } }
 */
router.get('/invoices/:invoiceId', authenticateCustomer, (req, res) => {
  try {
    const customerId = req.customer.customerId
    const invoiceId = req.params.invoiceId

    // Get invoice and verify customer owns the order
    const invoice = db.prepare(`
      SELECT 
        i.id,
        i.invoice_number as number,
        i.generated_at as date,
        i.pdf_path as pdfPath,
        o.id as orderId,
        o.total_amount as total,
        o.customer_id
      FROM invoices i
      JOIN orders o ON i.order_id = o.id
      WHERE i.id = ?
    `).get(invoiceId)

    if (!invoice) {
      return res.status(404).json({ ok: false, error: 'Invoice not found' })
    }

    // Verify customer owns the order
    if (invoice.customer_id !== customerId) {
      return res.status(403).json({ ok: false, error: 'You don\'t have access to this invoice' })
    }

    // Get order items
    const order = db.prepare(`
      SELECT 
        product_id as productId,
        size,
        quantity,
        total_amount as total
      FROM orders
      WHERE id = ?
    `).get(invoice.orderId)

    const product = db.prepare(`
      SELECT name, color, price
      FROM products
      WHERE id = ?
    `).get(order.productId)

    res.json({
      ok: true,
      invoice: {
        id: invoice.id,
        number: invoice.number,
        date: invoice.date,
        pdfPath: invoice.pdfPath,
        total: invoice.total,
        items: [
          {
            productName: product?.name,
            productColor: product?.color,
            size: order.size,
            quantity: order.quantity,
            price: product?.price,
            subtotal: order.total
          }
        ]
      }
    })
  } catch (error) {
    console.error('Get invoice error:', error)
    res.status(500).json({ ok: false, error: 'Failed to get invoice' })
  }
})

/**
 * GET /api/customers/invoices/:invoiceId/download
 * Download invoice as PDF
 * Headers: Authorization: Bearer <token>
 * Response: PDF file with Content-Disposition: attachment
 */
router.get('/invoices/:invoiceId/download', authenticateCustomer, (req, res) => {
  try {
    const customerId = req.customer.customerId
    const invoiceId = req.params.invoiceId

    // Get invoice and verify customer owns the order
    const invoice = db.prepare(`
      SELECT 
        i.id,
        i.pdf_path as pdfPath,
        i.invoice_number as number,
        o.customer_id
      FROM invoices i
      JOIN orders o ON i.order_id = o.id
      WHERE i.id = ?
    `).get(invoiceId)

    if (!invoice) {
      return res.status(404).json({ ok: false, error: 'Invoice not found' })
    }

    // Verify customer owns the order
    if (invoice.customer_id !== customerId) {
      return res.status(403).json({ ok: false, error: 'You don\'t have access to this invoice' })
    }

    // TODO: Implement PDF generation and download
    // For now, return a placeholder response
    res.json({
      ok: true,
      message: 'Invoice download not yet implemented',
      invoiceNumber: invoice.number
    })
  } catch (error) {
    console.error('Download invoice error:', error)
    res.status(500).json({ ok: false, error: 'Failed to download invoice' })
  }
})

export default router
