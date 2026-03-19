import express from 'express'
import { Product } from '../models/Product.js'
import { authenticateAdmin } from '../middleware/auth.js'
import { validate, schemas } from '../middleware/validation.js'
import { Admin } from '../models/Admin.js'

const router = express.Router()

router.get('/', (req, res) => {
  try {
    const products = Product.getAll()
    res.json({ ok: true, products })
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message })
  }
})

router.get('/:id', (req, res) => {
  try {
    const product = Product.getById(req.params.id)
    if (!product) {
      return res.status(404).json({ ok: false, error: 'Product not found' })
    }
    res.json({ ok: true, product })
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message })
  }
})

router.patch('/:id/stock', authenticateAdmin, validate(schemas.updateStock), (req, res) => {
  try {
    const { size, quantity, action } = req.body

    let success = false
    if (action === 'set') {
      success = Product.setStock(req.params.id, size, quantity, req.admin.adminId, 'Manual stock update')
    } else if (action === 'add') {
      success = Product.addStock(req.params.id, size, quantity, req.admin.adminId, 'Manual stock addition')
    }

    if (!success) {
      return res.status(400).json({ ok: false, error: 'Failed to update stock' })
    }

    Admin.logAction(req.admin.adminId, 'UPDATE_STOCK', 'product', req.params.id, JSON.stringify({ size, quantity, action }), req.ip)

    const product = Product.getById(req.params.id)
    res.json({ ok: true, product })
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message })
  }
})

export default router

