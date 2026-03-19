import { Admin } from './models/Admin.js'

async function seedAdmin() {
  try {
    const existing = Admin.getByUsername('admin')
    if (existing) {
      console.log('⚠️  Admin user already exists')
      return
    }

    await Admin.create('admin', 'admin@example.com', 'admin123')
    console.log('✅ Admin user created')
    console.log('   Username: admin')
    console.log('   Password: admin123')
    console.log('   ⚠️  CHANGE THIS PASSWORD IN PRODUCTION!')
  } catch (error) {
    console.error('❌ Failed to create admin:', error.message)
  }
}

seedAdmin()
