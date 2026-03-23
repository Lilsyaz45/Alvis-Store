const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

function testDatabase() {
  console.log('🧪 Starting Data System Integrity Test...\\n');
  
  const dbPath = path.join('/Users/sattya/Desktop/Alvis/server', 'database.sqlite');
  
  if (!fs.existsSync(dbPath)) {
    console.error('❌ Database file not found at:', dbPath);
    return;
  }
  
  const db = new Database(dbPath, { readonly: true });
  
  try {
    // 1. Check Pragma
    const foreignKeys = db.pragma('foreign_keys', { simple: true });
    console.log(`1. Foreign Keys Enabled: ${foreignKeys ? '✅ YES' : '❌ NO'}`);
    
    // 2. Verify Core Tables Exist
    console.log('\\n2. Verifying Core Tables...');
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(t => t.name);
    
    const requiredTables = [
      'customers', 'products', 'product_sizes', 'orders', 
      'admins', 'oauth_accounts', 'password_reset_tokens'
    ];
    
    let allTablesExist = true;
    for (const table of requiredTables) {
      if (tables.includes(table)) {
        console.log(`  ✅ Table '${table}' exists.`);
      } else {
        console.error(`  ❌ Table '${table}' is MISSING!`);
        allTablesExist = false;
      }
    }
    
    // 3. Check Data Counts
    if (allTablesExist) {
      console.log('\\n3. Data Integrity & Record Counts...');
      const counts = {
        products: db.prepare('SELECT COUNT(*) as count FROM products').get().count,
        customers: db.prepare('SELECT COUNT(*) as count FROM customers').get().count,
        orders: db.prepare('SELECT COUNT(*) as count FROM orders').get().count,
        admins: db.prepare('SELECT COUNT(*) as count FROM admins').get().count
      };
      
      console.log(`  📦 Products Catalog: ${counts.products} records`);
      console.log(`  👤 Registered Customers: ${counts.customers} records`);
      console.log(`  🛒 Processed Orders: ${counts.orders} records`);
      console.log(`  👮 Admin Accounts: ${counts.admins} records`);
      
      if (counts.products > 0 && counts.admins > 0) {
        console.log('  ✅ Base seed data is intact.');
      } else {
        console.warn('  ⚠️ Warning: Products or Admins table is empty.');
      }
      
      // 4. Verify Customer Profile Schema Additions (Phase 1 checks)
      console.log('\\n4. Validating Phase 1 Schema additions to "customers"...');
      const customerColumns = db.prepare("PRAGMA table_info(customers)").all().map(c => c.name);
      const newColumns = ['google_id', 'google_email', 'profile_picture_url', 'oauth_provider'];
      
      let allColumnsExist = true;
      for (const col of newColumns) {
        if (customerColumns.includes(col)) {
          console.log(`  ✅ Column '${col}' exists in customers table.`);
        } else {
          console.error(`  ❌ Column '${col}' is MISSING from customers table!`);
          allColumnsExist = false;
        }
      }
    }
    
    console.log('\\n🎉 Data System Test Complete!');
    
  } catch (error) {
    console.error('\\n❌ Database Test Error:', error.message);
  } finally {
    db.close();
  }
}

testDatabase();
