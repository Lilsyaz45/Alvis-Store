import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import db from '../config/database.js'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'
const JWT_EXPIRES_IN = '24h'
const PASSWORD_RESET_EXPIRES_IN = 3600000 // 1 hour in milliseconds
const RATE_LIMIT_WINDOW = 15 * 60 * 1000 // 15 minutes in milliseconds
const RATE_LIMIT_MAX_ATTEMPTS = 5
const ACCOUNT_LOCK_DURATION = 15 * 60 * 1000 // 15 minutes in milliseconds

// In-memory store for rate limiting (can be replaced with Redis in production)
const rateLimitStore = new Map()

/**
 * Hash a password using bcrypt with cost factor 12
 * @param {string} password - The plaintext password to hash
 * @returns {Promise<string>} The hashed password
 */
export async function hashPassword(password) {
  const saltRounds = 12
  return bcrypt.hash(password, saltRounds)
}

/**
 * Verify a password against a bcrypt hash
 * @param {string} password - The plaintext password to verify
 * @param {string} hash - The bcrypt hash to verify against
 * @returns {Promise<boolean>} True if password matches hash, false otherwise
 */
export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash)
}

/**
 * Generate a JWT token for a customer with 24-hour expiration
 * @param {number} customerId - The customer ID
 * @returns {string} The JWT token
 */
export function generateToken(customerId) {
  return jwt.sign({ customerId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
}

/**
 * Verify and decode a JWT token
 * @param {string} token - The JWT token to verify
 * @returns {object|null} The decoded token payload or null if invalid/expired
 */
export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch (error) {
    return null
  }
}

/**
 * Generate a random password reset token
 * @returns {string} A random token string
 */
export function generateResetToken() {
  return crypto.randomBytes(32).toString('hex')
}

/**
 * Check if an email is rate limited (5 attempts per 15 minutes)
 * @param {string} email - The email address to check
 * @returns {boolean} True if rate limited, false otherwise
 */
export function checkRateLimit(email) {
  const now = Date.now()
  const attempts = rateLimitStore.get(email) || []

  // Remove attempts older than the rate limit window
  const recentAttempts = attempts.filter(timestamp => now - timestamp < RATE_LIMIT_WINDOW)

  // Update the store with recent attempts
  if (recentAttempts.length > 0) {
    rateLimitStore.set(email, recentAttempts)
  } else {
    rateLimitStore.delete(email)
  }

  // Check if we've exceeded the limit
  return recentAttempts.length >= RATE_LIMIT_MAX_ATTEMPTS
}

/**
 * Record a failed login attempt for an email
 * @param {string} email - The email address
 */
export function recordFailedAttempt(email) {
  const now = Date.now()
  const attempts = rateLimitStore.get(email) || []
  attempts.push(now)
  rateLimitStore.set(email, attempts)

  // If we've hit the limit, lock the account
  if (attempts.length >= RATE_LIMIT_MAX_ATTEMPTS) {
    const lockUntil = new Date(now + ACCOUNT_LOCK_DURATION)
    try {
      db.prepare('UPDATE customers SET locked_until = ? WHERE email = ?').run(lockUntil, email)
    } catch (error) {
      console.error('Error locking account:', error)
    }
  }
}

/**
 * Clear failed login attempts for an email
 * @param {string} email - The email address
 */
export function clearFailedAttempts(email) {
  rateLimitStore.delete(email)
  try {
    db.prepare('UPDATE customers SET failed_login_attempts = 0, locked_until = NULL WHERE email = ?').run(email)
  } catch (error) {
    console.error('Error clearing failed attempts:', error)
  }
}

/**
 * Log an authentication event for audit purposes
 * @param {number|null} customerId - The customer ID (null for registration/forgot password)
 * @param {string} eventType - The type of event (login, logout, failed_login, registration, etc.)
 * @param {object} details - Additional details about the event
 */
export function logAuthEvent(customerId, eventType, details = {}) {
  try {
    const { email, ipAddress, userAgent, success } = details
    const detailsJson = JSON.stringify(details)

    db.prepare(`
      INSERT INTO auth_events (customer_id, event_type, email, ip_address, user_agent, success, details, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `).run(customerId, eventType, email, ipAddress, userAgent, success !== false ? 1 : 0, detailsJson)
  } catch (error) {
    console.error('Error logging auth event:', error)
  }
}

/**
 * Store a password reset token in the database
 * @param {number} customerId - The customer ID
 * @param {string} token - The reset token
 * @returns {object} The stored token record
 */
export function storeResetToken(customerId, token) {
  const expiresAt = new Date(Date.now() + PASSWORD_RESET_EXPIRES_IN)

  try {
    const result = db.prepare(`
      INSERT INTO password_reset_tokens (customer_id, token, expires_at, created_at)
      VALUES (?, ?, ?, CURRENT_TIMESTAMP)
    `).run(customerId, token, expiresAt)

    return { id: result.lastInsertRowid, customerId, token, expiresAt }
  } catch (error) {
    console.error('Error storing reset token:', error)
    return null
  }
}

/**
 * Verify a password reset token
 * @param {string} token - The reset token to verify
 * @returns {object|null} The token record if valid, null otherwise
 */
export function verifyResetToken(token) {
  try {
    const record = db.prepare(`
      SELECT * FROM password_reset_tokens
      WHERE token = ? AND used_at IS NULL AND expires_at > CURRENT_TIMESTAMP
    `).get(token)

    return record || null
  } catch (error) {
    console.error('Error verifying reset token:', error)
    return null
  }
}

/**
 * Mark a password reset token as used
 * @param {string} token - The reset token to mark as used
 */
export function markResetTokenAsUsed(token) {
  try {
    db.prepare(`
      UPDATE password_reset_tokens
      SET used_at = CURRENT_TIMESTAMP
      WHERE token = ?
    `).run(token)
  } catch (error) {
    console.error('Error marking reset token as used:', error)
  }
}

/**
 * Invalidate all JWT tokens for a customer (by updating password)
 * This is done by updating the password_hash, which effectively invalidates all tokens
 * since tokens are issued based on the customer ID and password hash
 * @param {number} customerId - The customer ID
 * @param {string} newPasswordHash - The new password hash
 */
export function invalidateAllTokens(customerId, newPasswordHash) {
  try {
    db.prepare(`
      UPDATE customers
      SET password_hash = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(newPasswordHash, customerId)
  } catch (error) {
    console.error('Error invalidating tokens:', error)
  }
}

/**
 * Check if a customer account is locked
 * @param {string} email - The email address
 * @returns {boolean} True if account is locked, false otherwise
 */
export function isAccountLocked(email) {
  try {
    const customer = db.prepare('SELECT locked_until FROM customers WHERE email = ?').get(email)

    if (!customer || !customer.locked_until) {
      return false
    }

    const now = new Date()
    const lockedUntil = new Date(customer.locked_until)

    if (now > lockedUntil) {
      // Lock has expired, unlock the account
      db.prepare('UPDATE customers SET locked_until = NULL WHERE email = ?').run(email)
      return false
    }

    return true
  } catch (error) {
    console.error('Error checking account lock:', error)
    return false
  }
}

/**
 * Unlock a customer account
 * @param {string} email - The email address
 */
export function unlockAccount(email) {
  try {
    db.prepare('UPDATE customers SET locked_until = NULL, failed_login_attempts = 0 WHERE email = ?').run(email)
  } catch (error) {
    console.error('Error unlocking account:', error)
  }
}
