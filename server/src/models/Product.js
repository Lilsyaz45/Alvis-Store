import db from '../config/database.js'

export class Product {
  static getAll() {
    const products = db.prepare('SELECT * FROM products').all()
    
    return products.map(product => {
      const sizes = db.prepare('SELECT size, stock FROM product_sizes WHERE product_id = ?').all(product.id)
      return { ...product, sizes }
    })
  }

  static getById(id) {
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id)
    if (!product) return null
    
    const sizes = db.prepare('SELECT size, stock FROM product_sizes WHERE product_id = ?').all(id)
    return { ...product, sizes }
  }

  static create(product) {
    const stmt = db.prepare(`
      INSERT INTO products (name, color, price, image, description)
      VALUES (?, ?, ?, ?, ?)
    `)
    const result = stmt.run(product.name, product.color, product.price, product.image, product.description)
    return result.lastInsertRowid
  }

  static addSize(productId, size, stock) {
    const stmt = db.prepare(`
      INSERT INTO product_sizes (product_id, size, stock)
      VALUES (?, ?, ?)
      ON CONFLICT(product_id, size) DO UPDATE SET stock = stock + ?
    `)
    return stmt.run(productId, size, stock, stock)
  }

  static updateStock(productId, size, quantity) {
    const transaction = db.transaction(() => {
      const current = db.prepare('SELECT stock FROM product_sizes WHERE product_id = ? AND size = ?').get(productId, size)
      
      if (!current || current.stock < quantity) {
        throw new Error('Insufficient stock')
      }
      
      const oldStock = current.stock
      const newStock = oldStock - quantity
      
      const stmt = db.prepare(`
        UPDATE product_sizes 
        SET stock = stock - ?, updated_at = CURRENT_TIMESTAMP 
        WHERE product_id = ? AND size = ? AND stock >= ?
      `)
      const result = stmt.run(quantity, productId, size, quantity)
      
      if (result.changes > 0) {
        db.prepare(`
          INSERT INTO stock_history (product_id, size, old_stock, new_stock, change_amount, change_type, reason)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(productId, size, oldStock, newStock, -quantity, 'order_completed', 'Stock decreased after payment')
      }
      
      return result.changes > 0
    })
    
    return transaction()
  }

  static setStock(productId, size, newStock, adminId = null, reason = null) {
    const current = db.prepare('SELECT stock FROM product_sizes WHERE product_id = ? AND size = ?').get(productId, size)
    if (!current) return false
    
    const oldStock = current.stock
    
    const stmt = db.prepare(`
      UPDATE product_sizes 
      SET stock = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE product_id = ? AND size = ?
    `)
    const result = stmt.run(newStock, productId, size)
    
    if (result.changes > 0 && adminId) {
      db.prepare(`
        INSERT INTO stock_history (product_id, size, old_stock, new_stock, change_amount, change_type, admin_id, reason)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(productId, size, oldStock, newStock, newStock - oldStock, 'admin_set', adminId, reason || 'Stock set by admin')
    }
    
    return result.changes > 0
  }

  static addStock(productId, size, quantity, adminId = null, reason = null) {
    const current = db.prepare('SELECT stock FROM product_sizes WHERE product_id = ? AND size = ?').get(productId, size)
    if (!current) return false
    
    const oldStock = current.stock
    const newStock = oldStock + quantity
    
    const stmt = db.prepare(`
      UPDATE product_sizes 
      SET stock = stock + ?, updated_at = CURRENT_TIMESTAMP 
      WHERE product_id = ? AND size = ?
    `)
    const result = stmt.run(quantity, productId, size)
    
    if (result.changes > 0 && adminId) {
      db.prepare(`
        INSERT INTO stock_history (product_id, size, old_stock, new_stock, change_amount, change_type, admin_id, reason)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(productId, size, oldStock, newStock, quantity, 'admin_add', adminId, reason || 'Stock added by admin')
    }
    
    return result.changes > 0
  }

  static checkStock(productId, size, quantity) {
    const sizeStock = db.prepare('SELECT stock FROM product_sizes WHERE product_id = ? AND size = ?').get(productId, size)
    return sizeStock && sizeStock.stock >= quantity
  }

  static update(id, data) {
    const { name, color, price, image, description } = data
    const stmt = db.prepare(`
      UPDATE products 
      SET name = ?, color = ?, price = ?, image = ?, description = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `)
    return stmt.run(name, color, price, image, description, id)
  }

  static delete(id) {
    const transaction = db.transaction(() => {
      // Delete sizes first
      db.prepare('DELETE FROM product_sizes WHERE product_id = ?').run(id)
      // Delete stock history
      db.prepare('DELETE FROM stock_history WHERE product_id = ?').run(id)
      // Delete product
      return db.prepare('DELETE FROM products WHERE id = ?').run(id)
    })
    return transaction()
  }

  static upsertSize(productId, size, stock) {
    const stmt = db.prepare(`
      INSERT INTO product_sizes (product_id, size, stock, updated_at)
      VALUES (?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(product_id, size) DO UPDATE SET 
        stock = excluded.stock,
        updated_at = CURRENT_TIMESTAMP
    `)
    return stmt.run(productId, size, stock)
  }
}
