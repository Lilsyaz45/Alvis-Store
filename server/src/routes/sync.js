import express from 'express'
import { Product } from '../models/Product.js'

const router = express.Router()

router.get('/products', (req, res) => {
  try {
    const products = Product.getAll()
    
    const formatted = products.map(p => ({
      dbId: p.id,
      name: p.name,
      price: p.price,
      stock: p.stock,
      image: p.image
    }))
    
    res.json({ ok: true, products: formatted })
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message })
  }
})

export default router
