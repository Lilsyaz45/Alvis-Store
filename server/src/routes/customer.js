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

/**
 * PATCH /api/customers/profile
 * Update authenticated customer's profile
 * Headers: Authorization: Bearer <token>
 * Body: { name, phone, address, currentPassword }
 */
router.patch('/profile', authenticateCustomer, async (req, res) => {
  try {
    const customerId = req.customer.customerId
    const { name, phone, address, currentPassword } = req.body

    // Basic validation
    if (!name || !phone || !address || !currentPassword) {
      return res.status(400).json({ ok: false, error: 'Missing required fields' })
    }

    // Verify current password
    const customer = db.prepare('SELECT password_hash FROM customers WHERE id = ?').get(customerId)
    if (!customer) {
      return res.status(404).json({ ok: false, error: 'Customer not found' })
    }

    const { verifyPassword } = await import('../services/customer-auth.js')
    const isValid = await verifyPassword(currentPassword, customer.password_hash)
    if (!isValid) {
      return res.status(401).json({ ok: false, error: 'Invalid current password' })
    }

    // Update profile
    db.prepare(`
      UPDATE customers 
      SET name = ?, phone = ?, address = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(name, phone, address, customerId)

    const updatedCustomer = db.prepare(`
      SELECT id, email, name, phone, address, created_at as createdAt, last_login as lastLogin
      FROM customers
      WHERE id = ?
    `).get(customerId)

    res.json({ ok: true, customer: updatedCustomer })
  } catch (error) {
    console.error('Update profile error:', error)
    res.status(500).json({ ok: false, error: 'Failed to update profile' })
  }
})

/**
 * POST /api/customers/change-password
 * Change password
 * Headers: Authorization: Bearer <token>
 * Body: { currentPassword, newPassword }
 */
router.post('/change-password', authenticateCustomer, async (req, res) => {
  try {
    const customerId = req.customer.customerId
    const { currentPassword, newPassword } = req.body

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ ok: false, error: 'Missing required fields' })
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ ok: false, error: 'Password must be at least 8 characters long' })
    }

    // Verify current password
    const customer = db.prepare('SELECT password_hash FROM customers WHERE id = ?').get(customerId)
    if (!customer) {
      return res.status(404).json({ ok: false, error: 'Customer not found' })
    }

    const { verifyPassword, hashPassword } = await import('../services/customer-auth.js')
    const isValid = await verifyPassword(currentPassword, customer.password_hash)
    if (!isValid) {
      return res.status(401).json({ ok: false, error: 'Invalid current password' })
    }

    const newHash = await hashPassword(newPassword)

    db.prepare('UPDATE customers SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(newHash, customerId)

    res.json({ ok: true, message: 'Password changed successfully' })
  } catch (error) {
    console.error('Change password error:', error)
    res.status(500).json({ ok: false, error: 'Failed to change password' })
  }
})

/**
 * POST /api/customers/forgot-password
 * Request password reset link
 * Body: { email }
 */
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body

    if (!email) {
      return res.status(400).json({ ok: false, error: 'Email is required' })
    }

    const { checkResetRateLimit, recordResetAttempt, generateResetToken } = await import('../services/password-reset.js')

    if (checkResetRateLimit(email)) {
      return res.status(429).json({ ok: false, error: 'Too many reset requests. Please try again later.' })
    }

    recordResetAttempt(email)

    const customer = db.prepare('SELECT id, name FROM customers WHERE email = ?').get(email)
    
    // Always return success to prevent email enumeration
    if (!customer) {
      return res.json({ ok: true, message: 'If an account exists, a reset link will be sent.' })
    }

    const { token } = generateResetToken(customer.id)
    
    // Construct reset link
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173'
    const resetLink = `${frontendUrl}/reset-password?token=${token}`

    const { sendPasswordResetEmail } = await import('../services/email.js')
    
    // Send email asynchronously without blocking the response
    sendPasswordResetEmail(email, customer.name, resetLink).catch(console.error)

    res.json({ ok: true, message: 'If an account exists, a reset link will be sent.' })
  } catch (error) {
    console.error('Forgot password error:', error)
    res.status(500).json({ ok: false, error: 'Failed to process request' })
  }
})

/**
 * POST /api/customers/reset-password
 * Reset password using token
 * Body: { token, newPassword }
 */
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body

    if (!token || !newPassword) {
      return res.status(400).json({ ok: false, error: 'Missing required fields' })
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ ok: false, error: 'Password must be at least 8 characters long' })
    }

    const { verifyResetToken, expireResetToken } = await import('../services/password-reset.js')
    const tokenRecord = verifyResetToken(token)

    if (!tokenRecord) {
      return res.status(400).json({ ok: false, error: 'Invalid or expired token' })
    }

    const { hashPassword } = await import('../services/customer-auth.js')
    const newHash = await hashPassword(newPassword)

    // Update password inside a transaction
    const updatePassword = db.transaction(() => {
      db.prepare('UPDATE customers SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(newHash, tokenRecord.customer_id)
      expireResetToken(tokenRecord.id)
    })
    
    updatePassword()

    res.json({ ok: true, message: 'Password reset successfully' })
  } catch (error) {
    console.error('Reset password error:', error)
    res.status(500).json({ ok: false, error: 'Failed to reset password' })
  }
})

/**
 * GET /api/customers/orders
 * Get all orders for the authenticated customer
 * Headers: Authorization: Bearer <token>
 */
router.get('/orders', authenticateCustomer, (req, res) => {
  try {
    const customerId = req.customer.customerId
    const email = req.customer.email

    const orders = db.prepare(`
      SELECT o.*, p.name as product_name, p.image as product_image
      FROM orders o
      JOIN products p ON o.product_id = p.id
      WHERE o.customer_id = ? OR o.customer_email = ?
      ORDER BY o.created_at DESC
    `).all(customerId, email)

    res.json({ ok: true, orders })
  } catch (error) {
    console.error('Get orders error:', error)
    res.status(500).json({ ok: false, error: 'Failed to get orders' })
  }
})

/**
 * GET /api/customers/orders/:orderId
 * Get a specific order details
 * Headers: Authorization: Bearer <token>
 */
router.get('/orders/:orderId', authenticateCustomer, (req, res) => {
  try {
    const customerId = req.customer.customerId
    const email = req.customer.email
    const { orderId } = req.params

    const order = db.prepare(`
      SELECT o.*, p.name as product_name, p.image as product_image, p.price as product_price
      FROM orders o
      JOIN products p ON o.product_id = p.id
      WHERE (o.customer_id = ? OR o.customer_email = ?) AND o.order_id = ?
    `).get(customerId, email, orderId)

    if (!order) {
      return res.status(404).json({ ok: false, error: 'Order not found' })
    }

    res.json({ ok: true, order })
  } catch (error) {
    console.error('Get order details error:', error)
    res.status(500).json({ ok: false, error: 'Failed to get order details' })
  }
})

/**
 * POST /api/customers/link-google
 * Link a Google account to current profile
 * Headers: Authorization: Bearer <token>
 * Body: { token (Google JWT) }
 */
router.post('/link-google', authenticateCustomer, async (req, res) => {
  try {
    const customerId = req.customer.customerId
    const { token: googleToken } = req.body

    if (!googleToken) {
      return res.status(400).json({ ok: false, error: 'Google token is required' })
    }

    const { verifyGoogleToken, storeOAuthAccount } = await import('../services/google-oauth.js')
    const payload = await verifyGoogleToken(googleToken)

    if (!payload) {
      return res.status(401).json({ ok: false, error: 'Invalid Google token' })
    }

    // Check if another user is already linked to this google account
    const existingLink = db.prepare('SELECT id FROM customers WHERE google_id = ? AND id != ?').get(payload.googleId, customerId)
    if (existingLink) {
      return res.status(400).json({ ok: false, error: 'This Google account is already linked to another profile' })
    }

    // Update customer and store oauth account inside transaction
    const linkAccount = db.transaction(() => {
      db.prepare(`
        UPDATE customers 
        SET google_id = ?, google_email = ?, oauth_provider = 'google'
        WHERE id = ?
      `).run(payload.googleId, payload.email, customerId)

      // Also set profile picture if existing is empty
      db.prepare(`
        UPDATE customers 
        SET profile_picture_url = ?
        WHERE id = ? AND (profile_picture_url IS NULL OR profile_picture_url = '')
      `).run(payload.picture, customerId)

      storeOAuthAccount(customerId, 'google', payload.googleId, payload.email)
    })

    linkAccount()

    res.json({ ok: true, message: 'Google account linked successfully', email: payload.email })
  } catch (error) {
    console.error('Link Google error:', error)
    res.status(500).json({ ok: false, error: 'Failed to link Google account' })
  }
})

/**
 * DELETE /api/customers/unlink-google
 * Unlink Google account from current profile
 * Headers: Authorization: Bearer <token>
 * Body: { password }
 */
router.delete('/unlink-google', authenticateCustomer, async (req, res) => {
  try {
    const customerId = req.customer.customerId
    const { password } = req.body

    if (!password) {
      return res.status(400).json({ ok: false, error: 'Password is required to unlink account' })
    }

    const customer = db.prepare('SELECT password_hash FROM customers WHERE id = ?').get(customerId)
    if (!customer) {
      return res.status(404).json({ ok: false, error: 'Customer not found' })
    }

    const { verifyPassword } = await import('../services/customer-auth.js')
    const isValid = await verifyPassword(password, customer.password_hash)
    if (!isValid) {
      return res.status(401).json({ ok: false, error: 'Invalid password' })
    }

    const { removeOAuthAccount } = await import('../services/google-oauth.js')

    const unlinkAccount = db.transaction(() => {
      db.prepare(`
        UPDATE customers 
        SET google_id = NULL, google_email = NULL, oauth_provider = NULL
        WHERE id = ?
      `).run(customerId)

      removeOAuthAccount(customerId, 'google')
    })

    unlinkAccount()

    res.json({ ok: true, message: 'Google account unlinked successfully' })
  } catch (error) {
    console.error('Unlink Google error:', error)
    res.status(500).json({ ok: false, error: 'Failed to unlink Google account' })
  }
})

export default router
