import fetch from 'node-fetch'
import assert from 'assert'

const BASE_URL = 'http://localhost:4000'
let token = null
let customerEmail = "test.profile." + Date.now() + "@example.com"

async function runTests() {
  console.log('🧪 Starting Customer Profile Backend Tests...')

  try {
    // 1. Register a test user
    console.log('\\n1. Registering test user...')
    const regRes = await fetch(BASE_URL + '/api/customer/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: customerEmail,
        password: 'Password123',
        name: 'Test Profile User',
        phone: '123456789',
        address: '123 Test St'
      })
    })
    const regData = await regRes.json()
    assert.strictEqual(regData.ok, true, 'Registration should succeed')
    console.log('✅ Registered')

    // 2. Login
    console.log('\\n2. Logging in...')
    const loginRes = await fetch(BASE_URL + '/api/customer/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: customerEmail,
        password: 'Password123'
      })
    })
    const loginData = await loginRes.json()
    assert.strictEqual(loginData.ok, true, 'Login should succeed')
    token = loginData.token
    console.log('✅ Logged in, got token')

    // 3. Update Profile
    console.log('\\n3. Updating profile...')
    const updateRes = await fetch(BASE_URL + '/api/customers/profile', {
      method: 'PATCH',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
      },
      body: JSON.stringify({
        name: 'Updated Name',
        phone: '987654321',
        address: '456 New St',
        currentPassword: 'Password123'
      })
    })
    const updateData = await updateRes.json()
    assert.strictEqual(updateData.ok, true, 'Profile update should succeed')
    assert.strictEqual(updateData.customer.name, 'Updated Name')
    console.log('✅ Profile updated')

    // 4. Change Password
    console.log('\\n4. Changing password...')
    const changePwdRes = await fetch(BASE_URL + '/api/customers/change-password', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
      },
      body: JSON.stringify({
        currentPassword: 'Password123',
        newPassword: 'NewPassword123'
      })
    })
    const changePwdData = await changePwdRes.json()
    assert.strictEqual(changePwdData.ok, true, 'Password change should succeed')
    console.log('✅ Password changed')

    // 5. Forgot Password (Request Reset)
    console.log('\\n5. Requesting password reset...')
    const forgotRes = await fetch(BASE_URL + '/api/customers/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: customerEmail })
    })
    const forgotData = await forgotRes.json()
    assert.strictEqual(forgotData.ok, true, 'Forgot password should succeed')
    console.log('✅ Forgot password link requested')

    // 6. Test Orders API (Empty array expected)
    console.log('\\n6. Fetching order history...')
    const ordersRes = await fetch(BASE_URL + '/api/customers/orders', {
      headers: { 'Authorization': 'Bearer ' + token }
    })
    const ordersData = await ordersRes.json()
    assert.strictEqual(ordersData.ok, true, 'Orders fetch should succeed')
    assert(Array.isArray(ordersData.orders), 'Orders should be an array')
    console.log('✅ Order history fetched')

    console.log('\\n🎉 All Backend Foundation tests passed!')
  } catch (error) {
    console.error('\\n❌ Test failed:', error)
    process.exit(1)
  }
}

runTests()
