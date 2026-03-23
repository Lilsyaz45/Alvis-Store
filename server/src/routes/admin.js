import express from 'express'
import { Order } from '../models/Order.js'
import { Product } from '../models/Product.js'
import { Admin } from '../models/Admin.js'
import { authenticateAdmin } from '../middleware/auth.js'
import { validate, schemas } from '../middleware/validation.js'
import { auditLog } from '../middleware/audit.js'
import db from '../config/database.js'

const router = express.Router()

// All admin routes require authentication
router.use(authenticateAdmin)

// Orders Management
router.get('/orders', (req, res) => {
  try {
    const { status, startDate, endDate, search, page = 1, limit = 50 } = req.query
    
    let query = `
      SELECT o.*, p.name as product_name, p.color as product_color, p.image as product_image
      FROM orders o
      LEFT JOIN products p ON o.product_id = p.id
      WHERE 1=1
    `
    const params = []
    
    if (status) {
      query += ' AND o.status = ?'
      params.push(status)
    }
    
    if (startDate) {
      query += ' AND o.created_at >= ?'
      params.push(startDate)
    }
    
    if (endDate) {
      query += ' AND o.created_at <= ?'
      params.push(endDate)
    }
    
    if (search) {
      query += ' AND (o.customer_name LIKE ? OR o.customer_email LIKE ? OR o.order_id LIKE ?)'
      const searchPattern = `%${search}%`
      params.push(searchPattern, searchPattern, searchPattern)
    }
    
    query += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?'
    params.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit))
    
    const orders = db.prepare(query).all(...params)
    
    const countQuery = query.split('ORDER BY')[0].replace('SELECT o.*, p.name as product_name, p.color as product_color, p.image as product_image', 'SELECT COUNT(*) as total')
    const total = db.prepare(countQuery).get(...params.slice(0, -2))
    
    res.json({ orders, total: total.total, page: parseInt(page), limit: parseInt(limit) })
  } catch (error) {
    console.error('Get orders error:', error)
    res.status(500).json({ error: 'Failed to fetch orders' })
  }
})

router.patch('/orders/:orderId/status', validate(schemas.updateOrderStatus), (req, res) => {
  try {
    const { orderId } = req.params
    const { status } = req.body
    
    const order = Order.getByOrderId(orderId)
    if (!order) {
      return res.status(404).json({ error: 'Order not found' })
    }
    
    // If cancelling, restore stock
    if (status === 'cancelled' && order.payment_status === 'completed') {
      Product.addStock(order.product_id, order.size, order.quantity)
      
      const product = Product.getById(order.product_id)
      const sizeStock = product.sizes.find(s => s.size === order.size)
      
      db.prepare(`
        INSERT INTO stock_history (product_id, size, old_stock, new_stock, change_amount, change_type, admin_id, reason)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(order.product_id, order.size, sizeStock.stock - order.quantity, sizeStock.stock, order.quantity, 'order_cancelled', req.admin.adminId, `Order ${orderId} cancelled`)
    }
    
    Order.updateStatus(orderId, status)
    Admin.logAction(req.admin.adminId, 'UPDATE_ORDER_STATUS', 'order', orderId, JSON.stringify({ status }), req.ip)
    
    res.json({ message: 'Order status updated', orderId, status })
  } catch (error) {
    console.error('Update order status error:', error)
    res.status(500).json({ error: 'Failed to update order status' })
  }
})

router.get('/orders/export', (req, res) => {
  try {
    const { status, startDate, endDate } = req.query
    
    let query = `
      SELECT o.*, p.name as product_name, p.color as product_color
      FROM orders o
      LEFT JOIN products p ON o.product_id = p.id
      WHERE 1=1
    `
    const params = []
    
    if (status) {
      query += ' AND o.status = ?'
      params.push(status)
    }
    
    if (startDate) {
      query += ' AND o.created_at >= ?'
      params.push(startDate)
    }
    
    if (endDate) {
      query += ' AND o.created_at <= ?'
      params.push(endDate)
    }
    
    query += ' ORDER BY o.created_at DESC'
    
    const orders = db.prepare(query).all(...params)
    
    const csv = [
      'Order ID,Product,Size,Quantity,Total,Customer Name,Email,Phone,Status,Payment Status,Created At',
      ...orders.map(o => `${o.order_id},${o.product_name} ${o.product_color},${o.size},${o.quantity},${o.total_amount},${o.customer_name},${o.customer_email},${o.customer_phone},${o.status},${o.payment_status},${o.created_at}`)
    ].join('\n')
    
    Admin.logAction(req.admin.adminId, 'EXPORT_ORDERS', 'orders', null, null, req.ip)
    
    res.setHeader('Content-Type', 'text/csv')
    res.setHeader('Content-Disposition', 'attachment; filename=orders.csv')
    res.send(csv)
  } catch (error) {
    console.error('Export orders error:', error)
    res.status(500).json({ error: 'Failed to export orders' })
  }
})

// Stock Management
router.get('/stock', (req, res) => {
  try {
    const products = Product.getAll()
    res.json({ products })
  } catch (error) {
    console.error('Get stock error:', error)
    res.status(500).json({ error: 'Failed to fetch stock' })
  }
})

// --- Product Catalog Management ---

router.get('/products', (req, res) => {
  try {
    const products = Product.getAll()
    res.json({ products })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch products' })
  }
})

router.post('/products', auditLog('CREATE_PRODUCT', 'products'), (req, res) => {
  try {
    const { name, color, price, image, description, sizes } = req.body
    
    const productId = Product.create({ name, color, price, image, description })
    
    if (sizes && Array.isArray(sizes)) {
      for (const s of sizes) {
        Product.upsertSize(productId, s.size, s.stock || 0)
      }
    }
    
    res.status(201).json({ message: 'Product created', id: productId })
  } catch (error) {
    console.error('Create product error:', error)
    res.status(500).json({ error: 'Failed to create product' })
  }
})

router.patch('/products/:id', auditLog('UPDATE_PRODUCT', 'products'), (req, res) => {
  try {
    const { id } = req.params
    const { name, color, price, image, description, sizes } = req.body
    
    Product.update(id, { name, color, price, image, description })
    
    if (sizes && Array.isArray(sizes)) {
      for (const s of sizes) {
        Product.upsertSize(id, s.size, s.stock || 0)
      }
    }
    
    res.json({ message: 'Product updated', id })
  } catch (error) {
    console.error('Update product error:', error)
    res.status(500).json({ error: 'Failed to update product' })
  }
})

router.delete('/products/:id', auditLog('DELETE_PRODUCT', 'products'), (req, res) => {
  try {
    const { id } = req.params
    Product.delete(id)
    res.json({ message: 'Product deleted', id })
  } catch (error) {
    console.error('Delete product error:', error)
    res.status(500).json({ error: 'Failed to delete product' })
  }
})

// --- Customer Directory ---

router.get('/customers', (req, res) => {
  try {
    const customers = db.prepare(`
      SELECT 
        c.id, c.name, c.email, c.created_at, c.last_login, c.google_id,
        (SELECT COUNT(*) FROM orders WHERE customer_id = c.id) as order_count,
        (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE customer_id = c.id AND payment_status = 'completed') as total_spent
      FROM customers c
      ORDER BY c.created_at DESC
    `).all()
    res.json({ customers })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch customers' })
  }
})

router.get('/customers/:id', (req, res) => {
  try {
    const { id } = req.params
    const customer = db.prepare('SELECT id, name, email, google_email, phone, address, created_at, last_login, profile_picture_url FROM customers WHERE id = ?').get(id)
    
    if (!customer) return res.status(404).json({ error: 'Customer not found' })
    
    const orders = db.prepare(`
      SELECT o.*, p.name as product_name
      FROM orders o
      LEFT JOIN products p ON o.product_id = p.id
      WHERE o.customer_id = ?
      ORDER BY o.created_at DESC
    `).all(id)
    
    res.json({ customer, orders })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch customer details' })
  }
})

// --- System Activity & Logs ---

router.get('/audit-logs', (req, res) => {
  try {
    const logs = Admin.getAuditLog(150)
    res.json({ logs })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch audit logs' })
  }
})

router.get('/stock/history', (req, res) => {
  try {
    const { productId, limit = 100 } = req.query
    
    let query = `
      SELECT sh.*, p.name as product_name, p.color as product_color, a.username as admin_username
      FROM stock_history sh
      LEFT JOIN products p ON sh.product_id = p.id
      LEFT JOIN admins a ON sh.admin_id = a.id
      WHERE 1=1
    `
    const params = []
    
    if (productId) {
      query += ' AND sh.product_id = ?'
      params.push(productId)
    }
    
    query += ' ORDER BY sh.created_at DESC LIMIT ?'
    params.push(parseInt(limit))
    
    const history = db.prepare(query).all(...params)
    res.json({ history })
  } catch (error) {
    console.error('Get stock history error:', error)
    res.status(500).json({ error: 'Failed to fetch stock history' })
  }
})

router.post('/stock/bulk', (req, res) => {
  try {
    const { updates } = req.body
    
    if (!Array.isArray(updates)) {
      return res.status(400).json({ error: 'Updates must be an array' })
    }
    
    const transaction = db.transaction(() => {
      for (const update of updates) {
        const { productId, size, quantity, action } = update
        
        const product = Product.getById(productId)
        if (!product) continue
        
        const sizeStock = product.sizes.find(s => s.size === size)
        if (!sizeStock) continue
        
        const oldStock = sizeStock.stock
        let newStock
        
        if (action === 'set') {
          Product.setStock(productId, size, quantity)
          newStock = quantity
        } else {
          Product.addStock(productId, size, quantity)
          newStock = oldStock + quantity
        }
        
        db.prepare(`
          INSERT INTO stock_history (product_id, size, old_stock, new_stock, change_amount, change_type, admin_id, reason)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(productId, size, oldStock, newStock, newStock - oldStock, 'admin_bulk_update', req.admin.adminId, 'Bulk stock update')
      }
    })
    
    transaction()
    
    Admin.logAction(req.admin.adminId, 'BULK_STOCK_UPDATE', 'stock', null, JSON.stringify({ count: updates.length }), req.ip)
    
    res.json({ message: 'Stock updated successfully', count: updates.length })
  } catch (error) {
    console.error('Bulk stock update error:', error)
    res.status(500).json({ error: 'Failed to update stock' })
  }
})

// Analytics
router.get('/analytics', (req, res) => {
  try {
    const totalRevenue = db.prepare(`
      SELECT COALESCE(SUM(total_amount), 0) as total 
      FROM orders 
      WHERE payment_status = 'completed'
    `).get()
    
    const monthRevenue = db.prepare(`
      SELECT COALESCE(SUM(total_amount), 0) as total 
      FROM orders 
      WHERE payment_status = 'completed' 
      AND created_at >= date('now', 'start of month')
    `).get()
    
    const weekRevenue = db.prepare(`
      SELECT COALESCE(SUM(total_amount), 0) as total 
      FROM orders 
      WHERE payment_status = 'completed' 
      AND created_at >= date('now', '-7 days')
    `).get()
    
    const dayRevenue = db.prepare(`
      SELECT COALESCE(SUM(total_amount), 0) as total 
      FROM orders 
      WHERE payment_status = 'completed' 
      AND created_at >= date('now', 'start of day')
    `).get()
    
    const orderStats = db.prepare(`
      SELECT status, COUNT(*) as count 
      FROM orders 
      GROUP BY status
    `).all()
    
    const topProducts = db.prepare(`
      SELECT p.name, p.color, COUNT(o.id) as order_count, SUM(o.quantity) as total_quantity
      FROM orders o
      LEFT JOIN products p ON o.product_id = p.id
      WHERE o.payment_status = 'completed'
      GROUP BY o.product_id
      ORDER BY order_count DESC
      LIMIT 5
    `).all()
    
    const topSizes = db.prepare(`
      SELECT size, COUNT(*) as order_count, SUM(quantity) as total_quantity
      FROM orders
      WHERE payment_status = 'completed'
      GROUP BY size
      ORDER BY order_count DESC
    `).all()
    
    const recentOrders = db.prepare(`
      SELECT o.*, p.name as product_name, p.color as product_color
      FROM orders o
      LEFT JOIN products p ON o.product_id = p.id
      ORDER BY o.created_at DESC
      LIMIT 10
    `).all()
    
    res.json({
      revenue: {
        total: totalRevenue.total,
        month: monthRevenue.total,
        week: weekRevenue.total,
        day: dayRevenue.total
      },
      orders: orderStats,
      topProducts,
      topSizes,
      recentOrders
    })
  } catch (error) {
    console.error('Get analytics error:', error)
    res.status(500).json({ error: 'Failed to fetch analytics' })
  }
})

export default router
