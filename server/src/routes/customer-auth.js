import express from 'express'
import Joi from 'joi'
import db from '../config/database.js'
import {
  hashPassword,
  verifyPassword,
  generateToken,
  verifyToken,
  checkRateLimit,
  recordFailedAttempt,
  clearFailedAttempts,
  logAuthEvent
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
      'string.pattern.base': 'Password must contain uppercase, lowercase, and number',
      'string.min': 'Password must be at least 8 characters'
    }),
  name: Joi.string().min(1).max(100).required(),
  phone: Joi.string().min(8).max(20).required(),
  address: Joi.string().min(1).max(500).required()
})

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
})

/**
 * POST /api/customer/auth/register
 * Register a new customer account
 */
router.post('/register', validate(registerSchema), async (req, res) => {
  try {
    const { email, password, name, phone, address } = req.body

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
      INSERT INTO customers (email, password_hash, name, phone, address, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).run(email, passwordHash, name, phone, address)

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
 * POST /api/customer/auth/login
 * Authenticate customer and return JWT token
 */
router.post('/login', validate(loginSchema), async (req, res) => {
  try {
    const { email, password } = req.body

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
    const token = generateToken(customer.id, customer.email)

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
 * POST /api/customer/auth/google
 * Authenticate customer via Google OAuth
 */
router.post('/google', async (req, res) => {
  try {
    const { token: googleToken } = req.body

    if (!googleToken) {
      return res.status(400).json({ ok: false, error: 'Google token is required' })
    }

    const { verifyGoogleToken, storeOAuthAccount } = await import('../services/google-oauth.js')
    const payload = await verifyGoogleToken(googleToken)

    if (!payload) {
      return res.status(401).json({ ok: false, error: 'Invalid Google token' })
    }

    let customer = db.prepare('SELECT * FROM customers WHERE google_id = ?').get(payload.googleId)

    if (!customer) {
      // Check if email exists
      customer = db.prepare('SELECT * FROM customers WHERE email = ?').get(payload.email)

      if (customer) {
        // Link existing account
        db.prepare('UPDATE customers SET google_id = ?, google_email = ?, oauth_provider = ? WHERE id = ?').run(payload.googleId, payload.email, 'google', customer.id)
        
        if (!customer.profile_picture_url) {
          db.prepare('UPDATE customers SET profile_picture_url = ? WHERE id = ?').run(payload.picture, customer.id)
        }
        
        storeOAuthAccount(customer.id, 'google', payload.googleId, payload.email)
      } else {
        // Auto-create account
        const crypto = await import('crypto')
        const randomPassword = await hashPassword(crypto.randomBytes(16).toString('hex'))
        
        const result = db.prepare(`
          INSERT INTO customers (email, password_hash, name, phone, address, google_id, google_email, profile_picture_url, oauth_provider)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(payload.email, randomPassword, payload.name, '', '', payload.googleId, payload.email, payload.picture, 'google')
        
        const customerId = result.lastInsertRowid
        customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(customerId)
        
        storeOAuthAccount(customerId, 'google', payload.googleId, payload.email)
      }
    }

    // Update last login
    db.prepare('UPDATE customers SET last_login = CURRENT_TIMESTAMP WHERE id = ?').run(customer.id)

    // Generate JWT token
    const token = generateToken(customer.id, customer.email)

    logAuthEvent(customer.id, 'google_login', {
      email: customer.email,
      success: true
    })

    res.json({
      ok: true,
      token,
      expiresIn: 86400 // 24 hours
    })
  } catch (error) {
    console.error('Google login error:', error)
    res.status(500).json({ ok: false, error: 'Google login failed' })
  }
})

/**
 * POST /api/customer/auth/logout
 * Logout customer (client-side token removal, server-side logging)
 */
router.post('/logout', (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7)
      const decoded = verifyToken(token)
      
      if (decoded) {
        logAuthEvent(decoded.customerId, 'logout', {
          email: decoded.email,
          success: true
        })
      }
    }

    res.json({ ok: true, message: 'Logged out successfully' })
  } catch (error) {
    console.error('Logout error:', error)
    res.status(500).json({ ok: false, error: 'Logout failed' })
  }
})

export default router
