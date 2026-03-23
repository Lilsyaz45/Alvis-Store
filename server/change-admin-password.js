/**
 * Change Admin Password Script
 * Usage: node change-admin-password.js <username> <new-password>
 * Example: node change-admin-password.js admin MyNewSecurePass123!
 */

import bcrypt from 'bcrypt';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database(path.join(__dirname, 'database.sqlite'));

const [,, username, newPassword] = process.argv;

if (!username || !newPassword) {
  console.error('Usage: node change-admin-password.js <username> <new-password>');
  console.error('Example: node change-admin-password.js admin MyNewSecurePass123!');
  process.exit(1);
}

if (newPassword.length < 8) {
  console.error('❌ Password must be at least 8 characters long.');
  process.exit(1);
}

const admin = db.prepare('SELECT * FROM admins WHERE username = ?').get(username);
if (!admin) {
  console.error(`❌ Admin "${username}" not found in the database.`);
  process.exit(1);
}

const passwordHash = await bcrypt.hash(newPassword, 12);
db.prepare('UPDATE admins SET password_hash = ? WHERE username = ?').run(passwordHash, username);

console.log(`✅ Password for admin "${username}" has been updated successfully!`);
db.close();
