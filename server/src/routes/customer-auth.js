import express from 'express'
import rateLimit from 'express-rate-limit'
import Joi from 'joi'
import db from '../config/database.js'
import {
  hashPassword,
  verifyPassword,
  generateToken,
  verifyToken,
  generateResetToken,
  checkRateLimit,
  recordFailedAttempt,
  clearFailedAttempts,
  logAuthEvent,
  storeResetToken,
  verifyResetToken,
  markResetTokenAsUsed,
  isAccountLocked,
  unlockAccount
} from '../services/customer-auth.js'
import { validate } from '../middleware/validation.js'

const router = express.Router()

// Validation schemas
const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string()
    .min(8)
    .pattern(/[A-Z]/)
    .pattern(/[a-z]/)
    .pattern(/\d/)
    .required()
    .messages({
      'string.pattern.base': 'Password must contain uppercase, lowercase, and number'
    }),
  name: Joi.string().min(1).max(100).required()
})

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
})

const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required()
})

const resetPasswordSchema = Joi.object({
  token: Joi.string().required(),
  newPassword: Joi.string()
    .min(8)
    .pattern(/[A-Z]/)
    .pattern(/[a-z]/)
    .pattern(/\d/)
    .required()
    .messages({
      'string.pattern.base': 'Password must contain uppercase, lowercase, and number'
    })
})

// Middleware to extract token from Authorization header
function extractToken(req, res, next) {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ ok: false, error: 'Authorization token required' })
  }

  const token = authHeader.substring(7)
  const decoded = verifyToken(token)

  if (!decoded) {
    return res.status(401).json({ ok: false, error: 'Invalid or expired token' })
  }

  req.customerId = decoded.customerId
  req.token = token
  next()
}

// Rate limiting for login endpoint
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  // Use email from request body, fallback to IP
  keyGenerator: (req) => {
    return req.body?.email || req.ip
  }
})

/**
 * POST /api/auth/register
 * Register a new customer account
 */
router.post('/register', validate(registerSchema), async (req, res) => {
  try {
    const { email, password, name } = req.body

    // Check if email already exists
    const existingCustomer = db.prepare('SELECT id FROM customers WHERE email = ?').get(email)
    if (existingCustomer) {
      logAuthEvent(null, 'registration_failed', {
        email,
        reason: 'duplicate_email',
        success: false
      })
      return res.status(409).json({ ok: false, error: 'Email already registered' })
    }

    // Hash password
    const passwordHash = await hashPassword(password)

    // Create customer record
    const result = db.prepare(`
      INSERT INTO customers (email, password_hash, name, created_at, updated_at)
      VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).run(email, passwordHash, name)

    const customerId = result.lastInsertRowid

    // Log successful registration
    logAuthEvent(customerId, 'registration', {
      email,
      success: true
    })

    res.status(201).json({
      ok: true,
      message: 'Registration successful'
    })
  } catch (error) {
    console.error('Registration error:', error)
    res.status(500).json({ ok: false, error: 'Registration failed' })
  }
})

/**
 * POST /api/auth/login
 * Authenticate customer and return JWT token
 */
router.post('/login', loginLimiter, validate(loginSchema), async (req, res) => {
  try {
    const { email, password } = req.body

    // Check if account is locked
    if (isAccountLocked(email)) {
      logAuthEvent(null, 'login_failed', {
        email,
        reason: 'account_locked',
        success: false
      })
      return res.status(429).json({ ok: false, error: 'Account locked due to failed attempts' })
    }

    // Check rate limiting
    if (checkRateLimit(email)) {
      logAuthEvent(null, 'login_failed', {
        email,
        reason: 'rate_limited',
        success: false
      })
      return res.status(429).json({ ok: false, error: 'Too many login attempts, please try again later' })
    }

    // Get customer by email
    const customer = db.prepare('SELECT * FROM customers WHERE email = ?').get(email)

    if (!customer) {
      recordFailedAttempt(email)
      logAuthEvent(null, 'login_failed', {
        email,
        reason: 'invalid_credentials',
        success: false
      })
      return res.status(401).json({ ok: false, error: 'Invalid email or password' })
    }

    // Verify password
    const isValidPassword = await verifyPassword(password, customer.password_hash)

    if (!isValidPassword) {
      recordFailedAttempt(email)
      logAuthEvent(customer.id, 'login_failed', {
        email,
        reason: 'invalid_password',
        success: false
      })
      return res.status(401).json({ ok: false, error: 'Invalid email or password' })
    }

    // Clear failed attempts on successful login
    clearFailedAttempts(email)

    // Update last login timestamp
    db.prepare('UPDATE customers SET last_login = CURRENT_TIMESTAMP WHERE id = ?').run(customer.id)

    // Generate JWT token
    const token = generateToken(customer.id)

    // Log successful login
    logAuthEvent(customer.id, 'login', {
      email,
      success: true
    })

    res.json({
      ok: true,
      token,
      expiresIn: 86400 // 24 hours in seconds
    })
  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({ ok: false, error: 'Login failed' })
  }
})

/**
 * POST /api/auth/logout
 * Invalidate current session
 */
router.post('/logout', extractToken, (req, res) => {
  try {
    const customer = db.prepare('SELECT email FROM customers WHERE id = ?').get(req.customerId)

    if (customer) {
      logAuthEvent(req.customerId, 'logout', {
        email: customer.email,
        success: true
      })
    }

    res.json({ ok: true })
  } catch (error) {
    console.error('Logout error:', error)
    res.status(500).json({ ok: false, error: 'Logout failed' })
  }
})

/**
 * POST /api/auth/refresh
 * Refresh JWT token before expiration
 */
router.post('/refresh', extractToken, (req, res) => {
  try {
    const customer = db.prepare('SELECT email FROM customers WHERE id = ?').get(req.customerId)

    if (!customer) {
      return res.status(401).json({ ok: false, error: 'Customer not found' })
    }

    // Generate new token
    const token = generateToken(req.customerId)

    logAuthEvent(req.customerId, 'token_refresh', {
      email: customer.email,
      success: true
    })

    res.json({
      ok: true,
      token,
      expiresIn: 86400 // 24 hours in seconds
    })
  } catch (error) {
    console.error('Token refresh error:', error)
    res.status(500).json({ ok: false, error: 'Token refresh failed' })
  }
})

/**
 * POST /api/auth/forgot-password
 * Request password reset link
 */
router.post('/forgot-password', validate(forgotPasswordSchema), (req, res) => {
  try {
    const { email } = req.body

    // Get customer by email
    const customer = db.prepare('SELECT id FROM customers WHERE email = ?').get(email)

    if (!customer) {
      // Don't reveal whether email exists
      logAuthEvent(null, 'forgot_password_failed', {
        email,
        reason: 'email_not_found',
        success: false
      })
      return res.json({
        ok: true,
        message: 'Reset link sent to email'
      })
    }

    // Generate reset token
    const resetToken = generateResetToken()

    // Store reset token
    storeResetToken(customer.id, resetToken)

    // Log forgot password request
    logAuthEvent(customer.id, 'forgot_password', {
      email,
      success: true
    })

    // TODO: Send email with reset link
    // For now, just return success
    res.json({
      ok: true,
      message: 'Reset link sent to email'
    })
  } catch (error) {
    console.error('Forgot password error:', error)
    res.status(500).json({ ok: false, error: 'Forgot password request failed' })
  }
})

/**
 * POST /api/auth/reset-password
 * Reset password with valid token
 */
router.post('/reset-password', validate(resetPasswordSchema), async (req, res) => {
  try {
    const { token, newPassword } = req.body

    // Verify reset token
    const resetToken = verifyResetToken(token)

    if (!resetToken) {
      logAuthEvent(null, 'reset_password_failed', {
        reason: 'invalid_or_expired_token',
        success: false
      })
      return res.status(400).json({ ok: false, error: 'Invalid or expired reset link' })
    }

    // Hash new password
    const passwordHash = await hashPassword(newPassword)

    // Update customer password
    db.prepare('UPDATE customers SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(passwordHash, resetToken.customer_id)

    // Mark reset token as used
    markResetTokenAsUsed(token)

    // Log successful password reset
    logAuthEvent(resetToken.customer_id, 'password_reset', {
      success: true
    })

    res.json({
      ok: true,
      message: 'Password reset successful'
    })
  } catch (error) {
    console.error('Reset password error:', error)
    res.status(500).json({ ok: false, error: 'Password reset failed' })
  }
})

export default router
