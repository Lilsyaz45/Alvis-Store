import Database from 'better-sqlite3'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const db = new Database(path.join(__dirname, '../../database.sqlite'))

// Enable foreign keys
db.pragma('foreign_keys = ON')

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    color TEXT NOT NULL,
    price REAL NOT NULL,
    image TEXT,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS product_sizes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    size TEXT NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0 CHECK(stock >= 0),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id),
    UNIQUE(product_id, size)
  );

  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_login DATETIME
  );

  CREATE TABLE IF NOT EXISTS stock_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    size TEXT NOT NULL,
    old_stock INTEGER NOT NULL,
    new_stock INTEGER NOT NULL,
    change_amount INTEGER NOT NULL,
    change_type TEXT NOT NULL,
    admin_id INTEGER,
    reason TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (admin_id) REFERENCES admins(id)
  );

  CREATE TABLE IF NOT EXISTS admin_audit_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    admin_id INTEGER NOT NULL,
    action TEXT NOT NULL,
    resource TEXT NOT NULL,
    resource_id TEXT,
    details TEXT,
    ip_address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (admin_id) REFERENCES admins(id)
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT UNIQUE NOT NULL,
    product_id INTEGER NOT NULL,
    size TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    total_amount REAL NOT NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_address TEXT,
    status TEXT DEFAULT 'pending',
    payment_status TEXT DEFAULT 'pending',
    payment_tran_id TEXT,
    type TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id)
  );

  CREATE INDEX IF NOT EXISTS idx_orders_order_id ON orders(order_id);
  CREATE INDEX IF NOT EXISTS idx_orders_payment_tran_id ON orders(payment_tran_id);
  CREATE INDEX IF NOT EXISTS idx_product_sizes_product_id ON product_sizes(product_id);
  CREATE INDEX IF NOT EXISTS idx_stock_history_product_id ON stock_history(product_id);
  CREATE INDEX IF NOT EXISTS idx_admin_audit_log_admin_id ON admin_audit_log(admin_id);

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
    is_active BOOLEAN DEFAULT 1,
    google_id TEXT UNIQUE,
    google_email TEXT,
    profile_picture_url TEXT,
    oauth_provider TEXT,
    phone TEXT,
    address TEXT
  );

  CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);

  CREATE TABLE IF NOT EXISTS invoices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL UNIQUE,
    invoice_number TEXT UNIQUE NOT NULL,
    generated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    pdf_path TEXT,
    FOREIGN KEY (order_id) REFERENCES orders(id)
  );

  CREATE INDEX IF NOT EXISTS idx_invoices_order_id ON invoices(order_id);

  CREATE TABLE IF NOT EXISTS order_status (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    status TEXT NOT NULL,
    changed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    FOREIGN KEY (order_id) REFERENCES orders(id)
  );

  CREATE INDEX IF NOT EXISTS idx_order_status_order_id ON order_status(order_id);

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

  CREATE TABLE IF NOT EXISTS oauth_accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL,
    provider TEXT NOT NULL,
    provider_id TEXT NOT NULL,
    provider_email TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id),
    UNIQUE(provider, provider_id)
  );

  CREATE INDEX IF NOT EXISTS idx_oauth_accounts_customer_id ON oauth_accounts(customer_id);
  CREATE INDEX IF NOT EXISTS idx_oauth_accounts_provider_id ON oauth_accounts(provider_id);
` )

// Handle migration: Add customer_id column to orders table if it doesn't exist
try {
  const tableInfo = db.prepare("PRAGMA table_info(orders)").all()
  const hasCustomerId = tableInfo.some(col => col.name === 'customer_id')
  
  if (!hasCustomerId) {
    db.exec(`
      ALTER TABLE orders ADD COLUMN customer_id INTEGER;
      CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON orders(customer_id);
    `)
    console.log('✅ Added customer_id column to orders table')
  }
} catch (error) {
  console.error('⚠️  Could not add customer_id to orders:', error.message)
}

// Handle migration: Add missing columns to customers table
try {
  const tableInfo = db.prepare("PRAGMA table_info(customers)").all()
  const addedColumns = []
  
  if (!tableInfo.some(col => col.name === 'google_id')) {
    db.exec("ALTER TABLE customers ADD COLUMN google_id TEXT;")
    db.exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_customers_google_id ON customers(google_id);")
    addedColumns.push('google_id')
  }
  if (!tableInfo.some(col => col.name === 'google_email')) {
    db.exec("ALTER TABLE customers ADD COLUMN google_email TEXT;")
    addedColumns.push('google_email')
  }
  if (!tableInfo.some(col => col.name === 'profile_picture_url')) {
    db.exec("ALTER TABLE customers ADD COLUMN profile_picture_url TEXT;")
    addedColumns.push('profile_picture_url')
  }
  if (!tableInfo.some(col => col.name === 'oauth_provider')) {
    db.exec("ALTER TABLE customers ADD COLUMN oauth_provider TEXT;")
    addedColumns.push('oauth_provider')
  }
  if (!tableInfo.some(col => col.name === 'phone')) {
    db.exec("ALTER TABLE customers ADD COLUMN phone TEXT;")
    addedColumns.push('phone')
  }
  if (!tableInfo.some(col => col.name === 'address')) {
    db.exec("ALTER TABLE customers ADD COLUMN address TEXT;")
    addedColumns.push('address')
  }
  
  if (addedColumns.length > 0) {
    console.log(`✅ Added columns to customers table: ${addedColumns.join(', ')}`)
  }
} catch (error) {
  console.error('⚠️  Could not add columns to customers:', error.message)
}

console.log('✅ Database initialized')

export default db
