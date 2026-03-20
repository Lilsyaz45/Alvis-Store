import Database from 'better-sqlite3'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const db = new Database(path.join(__dirname, '../../database.sqlite'))

// Enable foreign keys
db.pragma('foreign_keys = ON')

console.log('🔄 Running migration: 001-customer-auth')

try {
  // Create customers table
  db.exec(`
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      last_login DATETIME,
      failed_login_attempts INTEGER DEFAULT 0,
      locked_until DATETIME,
      is_active BOOLEAN DEFAULT 1
    );

    CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);
  `)
  console.log('✅ Created customers table with email index')

  // Create invoices table
  db.exec(`
    CREATE TABLE IF NOT EXISTS invoices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL UNIQUE,
      invoice_number TEXT UNIQUE NOT NULL,
      generated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      pdf_path TEXT,
      FOREIGN KEY (order_id) REFERENCES orders(id)
    );

    CREATE INDEX IF NOT EXISTS idx_invoices_order_id ON invoices(order_id);
  `)
  console.log('✅ Created invoices table with order_id index')

  // Create order_status table
  db.exec(`
    CREATE TABLE IF NOT EXISTS order_status (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      status TEXT NOT NULL,
      changed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      notes TEXT,
      FOREIGN KEY (order_id) REFERENCES orders(id)
    );

    CREATE INDEX IF NOT EXISTS idx_order_status_order_id ON order_status(order_id);
  `)
  console.log('✅ Created order_status table with order_id index')

  // Create auth_events table
  db.exec(`
    CREATE TABLE IF NOT EXISTS auth_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER,
      event_type TEXT NOT NULL,
      email TEXT,
      ip_address TEXT,
      user_agent TEXT,
      success BOOLEAN,
      details TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES customers(id)
    );

    CREATE INDEX IF NOT EXISTS idx_auth_events_customer_id ON auth_events(customer_id);
    CREATE INDEX IF NOT EXISTS idx_auth_events_created_at ON auth_events(created_at);
  `)
  console.log('✅ Created auth_events table with customer_id and created_at indexes')

  // Create password_reset_tokens table
  db.exec(`
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      token TEXT UNIQUE NOT NULL,
      expires_at DATETIME NOT NULL,
      used_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES customers(id)
    );

    CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_token ON password_reset_tokens(token);
  `)
  console.log('✅ Created password_reset_tokens table with token index')

  // Modify orders table to add customer_id foreign key
  // First check if the column already exists
  const tableInfo = db.prepare("PRAGMA table_info(orders)").all()
  const hasCustomerId = tableInfo.some(col => col.name === 'customer_id')

  if (!hasCustomerId) {
    db.exec(`
      ALTER TABLE orders ADD COLUMN customer_id INTEGER;
      ALTER TABLE orders ADD FOREIGN KEY (customer_id) REFERENCES customers(id);
      CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON orders(customer_id);
    `)
    console.log('✅ Modified orders table to add customer_id foreign key')
  } else {
    console.log('ℹ️  orders table already has customer_id column')
  }

  console.log('✅ Migration 001-customer-auth completed successfully')
  process.exit(0)
} catch (error) {
  console.error('❌ Migration failed:', error.message)
  process.exit(1)
}
