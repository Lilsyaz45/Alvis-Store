import db from '../config/database.js'
import bcrypt from 'bcrypt'

export class Admin {
  static async create(username, email, password) {
    const passwordHash = await bcrypt.hash(password, 10)
    const stmt = db.prepare('INSERT INTO admins (username, email, password_hash) VALUES (?, ?, ?)')
    const result = stmt.run(username, email, passwordHash)
    return result.lastInsertRowid
  }

  static getById(id) {
    return db.prepare('SELECT id, username, email, created_at, last_login FROM admins WHERE id = ?').get(id)
  }

  static getByUsername(username) {
    return db.prepare('SELECT * FROM admins WHERE username = ?').get(username)
  }

  static async verifyPassword(password, passwordHash) {
    return await bcrypt.compare(password, passwordHash)
  }

  static updateLastLogin(id) {
    const stmt = db.prepare('UPDATE admins SET last_login = CURRENT_TIMESTAMP WHERE id = ?')
    return stmt.run(id)
  }

  static logAction(adminId, action, resource, resourceId = null, details = null, ipAddress = null) {
    const stmt = db.prepare(`
      INSERT INTO admin_audit_log (admin_id, action, resource, resource_id, details, ip_address)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    return stmt.run(adminId, action, resource, resourceId, details, ipAddress)
  }

  static getAuditLog(limit = 100) {
    return db.prepare(`
      SELECT al.*, a.username 
      FROM admin_audit_log al
      LEFT JOIN admins a ON al.admin_id = a.id
      ORDER BY al.created_at DESC
      LIMIT ?
    `).all(limit)
  }
}
