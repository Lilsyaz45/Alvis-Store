import Joi from 'joi'

export function validate(schema) {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false })
    
    if (error) {
      const errors = error.details.map(detail => detail.message)
      return res.status(400).json({ error: 'Validation failed', details: errors })
    }
    
    next()
  }
}

export const schemas = {
  login: Joi.object({
    username: Joi.string().required(),
    password: Joi.string().required()
  }),
  
  createOrder: Joi.object({
    // Single-item format (legacy)
    productId: Joi.number().integer().positive(),
    size: Joi.string().valid('S', 'M', 'L', 'XL'),
    quantity: Joi.number().integer().positive(),
    // Multi-item format
    items: Joi.array().items(
      Joi.object({
        productId: Joi.number().integer().positive().required(),
        size: Joi.string().valid('S', 'M', 'L', 'XL').required(),
        quantity: Joi.number().integer().positive().required()
      })
    ),
    // Customer info (required)
    customerName: Joi.string().min(2).max(100).required(),
    customerEmail: Joi.string().email().required(),
    customerPhone: Joi.string().min(8).max(20).allow('').optional(), // Made optional for guest checkout
    customerAddress: Joi.string().max(500).optional(),
    type: Joi.string().valid('pre-order', 'order').required()
  }).or('productId', 'items'), // At least one of productId or items must be present
  
  updateStock: Joi.object({
    size: Joi.string().valid('S', 'M', 'L', 'XL').required(),
    quantity: Joi.number().integer().min(0).required(),
    action: Joi.string().valid('set', 'add').required()
  }),
  
  updateOrderStatus: Joi.object({
    status: Joi.string().valid('pending', 'confirmed', 'cancelled', 'completed').required()
  })
}
