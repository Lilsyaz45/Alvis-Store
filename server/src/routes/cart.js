import express from 'express'
import { Product } from '../models/Product.js'

const router = express.Router()

/**
 * POST /api/cart/validate
 * Validates cart items against current stock levels
 * 
 * Request body:
 * {
 *   items: [
 *     { productId: number, size: string, quantity: number }
 *   ]
 * }
 * 
 * Response (Success):
 * {
 *   ok: true,
 *   valid: true,
 *   items: [
 *     { productId, size, quantity, availableStock, price }
 *   ]
 * }
 * 
 * Response (Validation Failed):
 * {
 *   ok: true,
 *   valid: false,
 *   errors: [
 *     { productId, size, requestedQuantity, availableStock, message }
 *   ]
 * }
 */
router.post('/validate', (req, res) => {
  try {
    const { items } = req.body

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        ok: false,
        error: 'invalid_request',
        message: 'Items array is required and must not be empty'
      })
    }

    const validatedItems = []
    const errors = []

    for (const item of items) {
      const { productId, size, quantity } = item

      // Validate input
      if (!productId || !size || !quantity) {
        errors.push({
          productId,
          size,
          requestedQuantity: quantity,
          message: 'Missing required fields: productId, size, quantity'
        })
        continue
      }

      if (quantity <= 0) {
        errors.push({
          productId,
          size,
          requestedQuantity: quantity,
          message: 'Quantity must be greater than 0'
        })
        continue
      }

      // Get product
      const product = Product.getById(productId)
      if (!product) {
        errors.push({
          productId,
          size,
          requestedQuantity: quantity,
          message: 'Product not found'
        })
        continue
      }

      // Get size stock
      const sizeData = product.sizes.find(s => s.size === size)
      if (!sizeData) {
        errors.push({
          productId,
          size,
          requestedQuantity: quantity,
          availableStock: 0,
          message: `Size ${size} not available for this product`
        })
        continue
      }

      const availableStock = sizeData.stock

      // Check stock
      if (quantity > availableStock) {
        errors.push({
          productId,
          size,
          requestedQuantity: quantity,
          availableStock,
          message: `Insufficient stock. Only ${availableStock} available for size ${size}`
        })
        continue
      }

      // Item is valid
      validatedItems.push({
        productId,
        size,
        quantity,
        availableStock,
        price: product.price,
        name: product.name,
        color: product.color
      })
    }

    // Return validation result
    if (errors.length > 0) {
      return res.json({
        ok: true,
        valid: false,
        validItems: validatedItems,
        errors
      })
    }

    res.json({
      ok: true,
      valid: true,
      items: validatedItems
    })
  } catch (error) {
    console.error('Cart validation error:', error)
    res.status(500).json({
      ok: false,
      error: 'validation_error',
      message: error.message
    })
  }
})

export default router
