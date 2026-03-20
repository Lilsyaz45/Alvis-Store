import Database from 'better-sqlite3'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const db = new Database(path.join(__dirname, '../../database.sqlite'))

// Enable foreign keys
db.pragma('foreign_keys = ON')

console.log('🔄 Running migration: 001-ecommerce-setup')

try {
  // Create customers table
  db.exec(`
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      last_login DATETIME,
      is_active BOOLEAN DEFAULT 1
    );

    CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);
  `)
  console.log('✅ Created customers table with email index')

  // Modify orders table - recreate without UNIQUE constraint on order_id
  const hasOrders = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='orders'").get()
  
  if (hasOrders) {
    // Backup existing orders
    db.exec(`CREATE TABLE orders_backup AS SELECT * FROM orders;`)
    console.log('✅ Backed up existing orders')
    
    // Drop old table
    db.exec(`DROP TABLE orders;`)
    console.log('✅ Dropped old orders table')
  }

  // Create new orders table without UNIQUE constraint on order_id
  db.exec(`
    CREATE TABLE orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL,
      product_id INTEGER NOT NULL,
      size TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      total_amount REAL NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_address TEXT,
      customer_id INTEGER,
      status TEXT DEFAULT 'pending',
      payment_status TEXT DEFAULT 'pending',
      payment_tran_id TEXT,
      type TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id),
      FOREIGN KEY (customer_id) REFERENCES customers(id)
    );

    CREATE INDEX IF NOT EXISTS idx_orders_order_id ON orders(order_id);
    CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON orders(customer_id);
  `)
  console.log('✅ Created orders table with indexes (order_id NOT UNIQUE)')

  // Restore backed up orders if they exist
  if (hasOrders) {
    try {
      db.exec(`INSERT INTO orders SELECT * FROM orders_backup;`)
      db.exec(`DROP TABLE orders_backup;`)
      console.log('✅ Restored existing orders')
    } catch (error) {
      console.log('⚠️  Could not restore old orders (foreign key constraint), dropping backup')
      db.exec(`DROP TABLE IF EXISTS orders_backup;`)
    }
  }

  // Create auth_events table for logging
  db.exec(`
    CREATE TABLE IF NOT EXISTS auth_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER,
      event_type TEXT NOT NULL,
      email TEXT,
      ip_address TEXT,
      success BOOLEAN,
      details TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES customers(id)
    );

    CREATE INDEX IF NOT EXISTS idx_auth_events_customer_id ON auth_events(customer_id);
    CREATE INDEX IF NOT EXISTS idx_auth_events_created_at ON auth_events(created_at);
  `)
  console.log('✅ Created auth_events table with indexes')

  console.log('✅ Migration 001-ecommerce-setup completed successfully')
  process.exit(0)
} catch (error) {
  console.error('❌ Migration failed:', error.message)
  process.exit(1)
}
