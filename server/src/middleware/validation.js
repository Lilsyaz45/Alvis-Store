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
    productId: Joi.number().integer().positive().required(),
    size: Joi.string().valid('S', 'M', 'L', 'XL').required(),
    quantity: Joi.number().integer().positive().required(),
    customerName: Joi.string().min(2).max(100).required(),
    customerEmail: Joi.string().email().required(),
    customerPhone: Joi.string().min(8).max(20).required(),
    customerAddress: Joi.string().max(500).optional(),
    type: Joi.string().valid('pre-order', 'order').required()
  }),
  
  updateStock: Joi.object({
    size: Joi.string().valid('S', 'M', 'L', 'XL').required(),
    quantity: Joi.number().integer().min(0).required(),
    action: Joi.string().valid('set', 'add').required()
  }),
  
  updateOrderStatus: Joi.object({
    status: Joi.string().valid('pending', 'confirmed', 'cancelled', 'completed').required()
  })
}
