import fetch from 'node-fetch'

const API_URL = 'http://localhost:4000/api'
let token = null

async function test(name, fn) {
  try {
    await fn()
    console.log(`✅ ${name}`)
  } catch (error) {
    console.error(`❌ ${name}: ${error.message}`)
  }
}

async function request(method, endpoint, body = null) {
  const options = {
    method,
    headers: { 'Content-Type': 'application/json' }
  }

  if (token) {
    options.headers.Authorization = `Bearer ${token}`
  }

  if (body) {
    options.body = JSON.stringify(body)
  }

  const response = await fetch(`${API_URL}${endpoint}`, options)
  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error || `HTTP ${response.status}`)
  }

  return data
}

async function runTests() {
  console.log('\n🧪 Admin Dashboard Backend Tests\n')

  // Test 1: Login
  await test('Login with correct credentials', async () => {
    const data = await request('POST', '/auth/login', {
      username: 'admin',
      password: 'admin123'
    })
    if (!data.token) throw new Error('No token returned')
    token = data.token
  })

  // Test 2: Verify token
  await test('Verify JWT token', async () => {
    const data = await request('GET', '/auth/verify')
    if (!data.admin || data.admin.username !== 'admin') throw new Error('Invalid admin data')
  })

  // Test 3: Login with wrong password
  await test('Login with wrong password should fail', async () => {
    try {
      await request('POST', '/auth/login', {
        username: 'admin',
        password: 'wrongpassword'
      })
      throw new Error('Should have failed')
    } catch (error) {
      if (!error.message.includes('Invalid credentials')) throw error
    }
  })

  // Test 4: Get orders
  await test('Get orders list', async () => {
    const data = await request('GET', '/admin/orders')
    if (!Array.isArray(data.orders)) throw new Error('Orders not an array')
  })

  // Test 5: Get stock
  await test('Get stock list', async () => {
    const data = await request('GET', '/admin/stock')
    if (!Array.isArray(data.products)) throw new Error('Products not an array')
  })

  // Test 6: Get analytics
  await test('Get analytics', async () => {
    const data = await request('GET', '/admin/analytics')
    if (!data.revenue || !data.orders) throw new Error('Missing analytics data')
  })

  // Test 7: Update stock (requires auth)
  await test('Update stock requires authentication', async () => {
    const oldToken = token
    token = null
    try {
      await request('PATCH', '/products/1/stock', {
        size: 'S',
        quantity: 5,
        action: 'set'
      })
      throw new Error('Should have failed without token')
    } catch (error) {
      if (!error.message.includes('No token')) throw error
    } finally {
      token = oldToken
    }
  })

  // Test 8: Update stock with auth
  await test('Update stock with authentication', async () => {
    const data = await request('PATCH', '/products/1/stock', {
      size: 'S',
      quantity: 5,
      action: 'set'
    })
    if (!data.product) throw new Error('No product returned')
  })

  // Test 9: Bulk stock update
  await test('Bulk stock update', async () => {
    const data = await request('POST', '/admin/stock/bulk', {
      updates: [
        { productId: 1, size: 'M', quantity: 10, action: 'set' },
        { productId: 1, size: 'L', quantity: 8, action: 'set' }
      ]
    })
    if (!data.message) throw new Error('No response')
  })

  // Test 10: Get stock history
  await test('Get stock history', async () => {
    const data = await request('GET', '/admin/stock/history')
    if (!Array.isArray(data.history)) throw new Error('History not an array')
  })

  // Test 11: Logout
  await test('Logout', async () => {
    await request('POST', '/auth/logout')
    token = null
  })

  // Test 12: Protected endpoint after logout
  await test('Protected endpoint after logout should fail', async () => {
    try {
      await request('GET', '/admin/orders')
      throw new Error('Should have failed')
    } catch (error) {
      if (!error.message.includes('No token')) throw error
    }
  })

  console.log('\n✨ Tests completed!\n')
}

runTests().catch(console.error)
