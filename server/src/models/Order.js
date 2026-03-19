import db from '../config/database.js'

export class Order {
  static create(orderData) {
    const stmt = db.prepare(`
      INSERT INTO orders (
        order_id, product_id, size, quantity, total_amount,
        customer_name, customer_email, customer_phone, customer_address,
        type, status, payment_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    
    const result = stmt.run(
      orderData.orderId,
      orderData.productId,
      orderData.size,
      orderData.quantity,
      orderData.totalAmount,
      orderData.customerName,
      orderData.customerEmail,
      orderData.customerPhone,
      orderData.customerAddress || '',
      orderData.type,
      'pending',
      'pending'
    )
    
    return result.lastInsertRowid
  }

  static getByOrderId(orderId) {
    return db.prepare('SELECT * FROM orders WHERE order_id = ?').get(orderId)
  }

  static updatePaymentStatus(orderId, status, tranId = null) {
    const stmt = db.prepare(`
      UPDATE orders 
      SET payment_status = ?, payment_tran_id = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE order_id = ?
    `)
    return stmt.run(status, tranId, orderId)
  }

  static updateStatus(orderId, status) {
    const stmt = db.prepare('UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE order_id = ?')
    return stmt.run(status, orderId)
  }

  static getAll(limit = 100) {
    return db.prepare(`
      SELECT o.*, p.name as product_name, p.color as product_color, p.image as product_image
      FROM orders o
      LEFT JOIN products p ON o.product_id = p.id
      ORDER BY o.created_at DESC
      LIMIT ?
    `).all(limit)
  }
}
