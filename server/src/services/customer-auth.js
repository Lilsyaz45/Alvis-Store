import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import db from '../config/database.js'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'
const JWT_EXPIRES_IN = '24h'
const SALT_ROUNDS = 10

// Rate limiting storage (in-memory, use Redis in production)
const loginAttempts = new Map()
const RATE_LIMIT_WINDOW = 15 * 60 * 1000 // 15 minutes
const MAX_ATTEMPTS = 5

/**
 * Hash a password using bcrypt
 */
export async function hashPassword(password) {
  return await bcrypt.hash(password, SALT_ROUNDS)
}

/**
 * Verify a password against a hash
 */
export async function verifyPassword(password, hash) {
  return await bcrypt.compare(password, hash)
}

/**
 * Generate a JWT token for a customer
 */
export function generateToken(customerId, email) {
  return jwt.sign(
    { customerId, email },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  )
}

/**
 * Verify and decode a JWT token
 */
export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch (error) {
    return null
  }
}

/**
 * Check if an email/IP has exceeded rate limit
 */
export function checkRateLimit(identifier) {
  const now = Date.now()
  const attempts = loginAttempts.get(identifier) || []
  
  // Remove old attempts outside the window
  const recentAttempts = attempts.filter(time => now - time < RATE_LIMIT_WINDOW)
  
  if (recentAttempts.length >= MAX_ATTEMPTS) {
    return true // Rate limited
  }
  
  return false
}

/**
 * Record a failed login attempt
 */
export function recordFailedAttempt(identifier) {
  const now = Date.now()
  const attempts = loginAttempts.get(identifier) || []
  attempts.push(now)
  loginAttempts.set(identifier, attempts)
}

/**
 * Clear failed attempts for an identifier
 */
export function clearFailedAttempts(identifier) {
  loginAttempts.delete(identifier)
}

/**
 * Log an authentication event
 */
export function logAuthEvent(customerId, eventType, details = {}) {
  try {
    const stmt = db.prepare(`
      INSERT INTO auth_events (customer_id, event_type, email, ip_address, success, details)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    
    stmt.run(
      customerId || null,
      eventType,
      details.email || null,
      details.ipAddress || null,
      details.success ? 1 : 0,
      JSON.stringify(details)
    )
  } catch (error) {
    console.error('Failed to log auth event:', error)
  }
}

/**
 * Clean up old rate limit entries (call periodically)
 */
export function cleanupRateLimits() {
  const now = Date.now()
  for (const [identifier, attempts] of loginAttempts.entries()) {
    const recentAttempts = attempts.filter(time => now - time < RATE_LIMIT_WINDOW)
    if (recentAttempts.length === 0) {
      loginAttempts.delete(identifier)
    } else {
      loginAttempts.set(identifier, recentAttempts)
    }
  }
}

// Clean up rate limits every 5 minutes
setInterval(cleanupRateLimits, 5 * 60 * 1000)
