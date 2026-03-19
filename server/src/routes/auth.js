import express from 'express'
import rateLimit from 'express-rate-limit'
import { Admin } from '../models/Admin.js'
import { generateToken } from '../services/auth.js'
import { authenticateAdmin } from '../middleware/auth.js'
import { validate, schemas } from '../middleware/validation.js'

const router = express.Router()

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { error: 'Too many login attempts, please try again later' }
})

router.post('/login', loginLimiter, validate(schemas.login), async (req, res) => {
  try {
    const { username, password } = req.body
    
    const admin = Admin.getByUsername(username)
    if (!admin) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const isValid = await Admin.verifyPassword(password, admin.password_hash)
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    Admin.updateLastLogin(admin.id)
    Admin.logAction(admin.id, 'LOGIN', 'auth', null, null, req.ip)

    const token = generateToken(admin.id, admin.username)
    
    res.json({
      token,
      admin: {
        id: admin.id,
        username: admin.username,
        email: admin.email
      }
    })
  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({ error: 'Login failed' })
  }
})

router.post('/logout', authenticateAdmin, (req, res) => {
  Admin.logAction(req.admin.adminId, 'LOGOUT', 'auth', null, null, req.ip)
  res.json({ message: 'Logged out successfully' })
})

router.get('/verify', authenticateAdmin, (req, res) => {
  const admin = Admin.getById(req.admin.adminId)
  if (!admin) {
    return res.status(401).json({ error: 'Admin not found' })
  }
  res.json({ admin })
})

export default router
