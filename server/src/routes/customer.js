import express from 'express'
import db from '../config/database.js'
import { authenticateCustomer } from '../middleware/auth.js'

const router = express.Router()

/**
 * GET /api/customers/profile
 * Get authenticated customer's profile
 * Headers: Authorization: Bearer <token>
 */
router.get('/profile', authenticateCustomer, (req, res) => {
  try {
    const customerId = req.customer.customerId

    const customer = db.prepare(`
      SELECT id, email, name, phone, address, created_at as createdAt, last_login as lastLogin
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

export default router
