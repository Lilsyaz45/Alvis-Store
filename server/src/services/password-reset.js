import crypto from 'crypto'
import db from '../config/database.js'

const RESET_TOKEN_EXPIRES_IN_MS = 24 * 60 * 60 * 1000 // 24 hours

// Rate limiting storage for password resets (in-memory)
const resetAttempts = new Map()
const RATE_LIMIT_WINDOW = 60 * 60 * 1000 // 1 hour
const MAX_ATTEMPTS = 5

/**
 * Check if an email has exceeded the rate limit for password resets
 */
export function checkResetRateLimit(email) {
  const now = Date.now()
  const attempts = resetAttempts.get(email) || []
  
  // Remove old attempts outside the window
  const recentAttempts = attempts.filter(time => now - time < RATE_LIMIT_WINDOW)
  
  if (recentAttempts.length >= MAX_ATTEMPTS) {
    return true // Rate limited
  }
  
  return false
}

/**
 * Record a password reset attempt
 */
export function recordResetAttempt(email) {
  const now = Date.now()
  const attempts = resetAttempts.get(email) || []
  attempts.push(now)
  resetAttempts.set(email, attempts)
}

/**
 * Clean up old rate limit entries (call periodically)
 */
export function cleanupResetRateLimits() {
  const now = Date.now()
  for (const [email, attempts] of resetAttempts.entries()) {
    const recentAttempts = attempts.filter(time => now - time < RATE_LIMIT_WINDOW)
    if (recentAttempts.length === 0) {
      resetAttempts.delete(email)
    } else {
      resetAttempts.set(email, recentAttempts)
    }
  }
}

// Clean up rate limits every hour
setInterval(cleanupResetRateLimits, 60 * 60 * 1000)

/**
 * Generate a new password reset token for a customer
 */
export function generateResetToken(customerId) {
  // Generate a secure random token
  const token = crypto.randomBytes(32).toString('hex')
  const expiresAt = new Date(Date.now() + RESET_TOKEN_EXPIRES_IN_MS).toISOString()

  // Invalidate any existing unused tokens for this customer
  db.prepare(`
    UPDATE password_reset_tokens 
    SET used_at = CURRENT_TIMESTAMP 
    WHERE customer_id = ? AND used_at IS NULL
  `).run(customerId)

  // Store the new token
  const stmt = db.prepare(`
    INSERT INTO password_reset_tokens (customer_id, token, expires_at)
    VALUES (?, ?, ?)
  `)
  
  const result = stmt.run(customerId, token, expiresAt)
  
  return {
    id: result.lastInsertRowid,
    token,
    expiresAt
  }
}

/**
 * Verify a reset token
 * Returns the token record if valid, otherwise null
 */
export function verifyResetToken(token) {
  const stmt = db.prepare(`
    SELECT t.*, c.email
    FROM password_reset_tokens t
    JOIN customers c ON t.customer_id = c.id
    WHERE t.token = ? AND t.used_at IS NULL
  `)
  
  const tokenRecord = stmt.get(token)
  
  if (!tokenRecord) {
    return null
  }
  
  const expiresAt = new Date(tokenRecord.expires_at).getTime()
  if (Date.now() > expiresAt) {
    return null // Token expired
  }
  
  return tokenRecord
}

/**
 * Mark a reset token as used
 */
export function expireResetToken(tokenId) {
  db.prepare(`
    UPDATE password_reset_tokens 
    SET used_at = CURRENT_TIMESTAMP 
    WHERE id = ?
  `).run(tokenId)
}
