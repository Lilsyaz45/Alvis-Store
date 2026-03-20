import { verifyToken } from '../services/auth.js'
import { verifyToken as verifyCustomerToken } from '../services/customer-auth.js'

export function authenticateAdmin(req, res, next) {
  const authHeader = req.headers.authorization
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' })
  }

  const token = authHeader.substring(7)
  const decoded = verifyToken(token)

  if (!decoded) {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }

  req.admin = decoded
  next()
}

/**
 * Middleware to authenticate customer requests using JWT token
 * Verifies token validity and expiration, extracts customer ID
 */
export function authenticateCustomer(req, res, next) {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ ok: false, error: 'Authorization token required' })
  }

  const token = authHeader.substring(7)
  const decoded = verifyCustomerToken(token)

  if (!decoded) {
    return res.status(401).json({ ok: false, error: 'Invalid or expired token' })
  }

  req.customer = decoded
  next()
}
