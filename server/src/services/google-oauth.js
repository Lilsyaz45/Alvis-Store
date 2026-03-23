import fetch from 'node-fetch'
import db from '../config/database.js'

/**
 * Verify a Google OAuth token
 * @param {string} token The ID token from Google
 * @returns {object|null} The verified payload or null if invalid
 */
export async function verifyGoogleToken(token) {
  try {
    // We use the tokeninfo endpoint to verify ID tokens easily
    const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${token}`)
    
    if (!response.ok) {
      console.error('Invalid Google token:', await response.text())
      return null
    }
    
    const payload = await response.json()
    
    // Ensure the token has necessary claims
    if (!payload.sub || !payload.email) {
      return null
    }

    return {
      googleId: payload.sub,
      email: payload.email,
      name: payload.name,
      picture: payload.picture,
      emailVerified: payload.email_verified === 'true' || payload.email_verified === true
    }
  } catch (error) {
    console.error('Google token verification failed:', error)
    return null
  }
}

/**
 * Store/Link an OAuth account for a customer
 */
export function storeOAuthAccount(customerId, provider, providerId, providerEmail) {
  const stmt = db.prepare(`
    INSERT INTO oauth_accounts (customer_id, provider, provider_id, provider_email)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(provider, provider_id) 
    DO UPDATE SET customer_id = excluded.customer_id, provider_email = excluded.provider_email
  `)
  
  stmt.run(customerId, provider, providerId, providerEmail)
}

/**
 * Remove/Unlink an OAuth account from a customer
 */
export function removeOAuthAccount(customerId, provider) {
  const stmt = db.prepare(`
    DELETE FROM oauth_accounts
    WHERE customer_id = ? AND provider = ?
  `)
  
  stmt.run(customerId, provider)
}

/**
 * Get all linked OAuth accounts for a customer
 */
export function getOAuthAccounts(customerId) {
  const stmt = db.prepare(`
    SELECT provider, provider_email, created_at
    FROM oauth_accounts
    WHERE customer_id = ?
  `)
  
  return stmt.all(customerId)
}
