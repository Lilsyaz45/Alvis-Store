import axios from 'axios'

const BASE_URL = 'http://localhost:4000/api/customer'

// Test data
const testCustomer = {
  name: 'John Doe',
  email: `test-${Date.now()}@example.com`,
  password: 'TestPassword123',
}

let authToken = null
let resetToken = null

// Helper function for colored output
const log = {
  success: (msg) => console.log('\x1b[32m✅\x1b[0m', msg),
  error: (msg) => console.log('\x1b[31m❌\x1b[0m', msg),
  info: (msg) => console.log('\x1b[36mℹ️\x1b[0m', msg),
  test: (msg) => console.log('\x1b[33m📝\x1b[0m', msg),
}

async function testRegistration() {
  log.test('Testing Registration...')
  try {
    const response = await axios.post(`${BASE_URL}/auth/register`, {
      email: testCustomer.email,
      password: testCustomer.password,
      name: testCustomer.name,
    })

    if (response.data.ok) {
      log.success(`Registration successful for ${testCustomer.email}`)
      return true
    }
  } catch (error) {
    const errorMsg = error.response?.data?.error || error.response?.data || error.message
    log.error(`Registration failed: ${JSON.stringify(errorMsg)}`)
    console.error('Full error:', error.response?.status, error.response?.data)
    return false
  }
}

async function testDuplicateRegistration() {
  log.test('Testing Duplicate Email Prevention...')
  try {
    await axios.post(`${BASE_URL}/auth/register`, {
      email: testCustomer.email,
      password: testCustomer.password,
      name: testCustomer.name,
    })
    log.error('Should have rejected duplicate email')
    return false
  } catch (error) {
    if (error.response?.status === 409) {
      log.success('Correctly rejected duplicate email')
      return true
    }
    log.error(`Unexpected error: ${error.message}`)
    return false
  }
}

async function testWeakPassword() {
  log.test('Testing Password Strength Validation...')
  try {
    await axios.post(`${BASE_URL}/auth/register`, {
      email: `weak-${Date.now()}@example.com`,
      password: 'weak',
      name: 'Test User',
    })
    log.error('Should have rejected weak password')
    return false
  } catch (error) {
    if (error.response?.status === 400) {
      log.success('Correctly rejected weak password')
      return true
    }
    log.error(`Unexpected error: ${error.message}`)
    return false
  }
}

async function testLogin() {
  log.test('Testing Login...')
  try {
    const response = await axios.post(`${BASE_URL}/auth/login`, {
      email: testCustomer.email,
      password: testCustomer.password,
    })

    if (response.data.ok && response.data.token) {
      authToken = response.data.token
      log.success(`Login successful, token received`)
      return true
    }
  } catch (error) {
    log.error(`Login failed: ${error.response?.data?.error || error.message}`)
    return false
  }
}

async function testInvalidLogin() {
  log.test('Testing Invalid Credentials...')
  try {
    await axios.post(`${BASE_URL}/auth/login`, {
      email: testCustomer.email,
      password: 'WrongPassword123',
    })
    log.error('Should have rejected invalid password')
    return false
  } catch (error) {
    if (error.response?.status === 401) {
      log.success('Correctly rejected invalid credentials')
      return true
    }
    log.error(`Unexpected error: ${error.message}`)
    return false
  }
}

async function testGetProfile() {
  log.test('Testing Get Customer Profile...')
  try {
    const response = await axios.get(`http://localhost:4000/api/customers/profile`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    })

    if (response.data.ok && response.data.customer) {
      log.success(`Profile retrieved: ${response.data.customer.name} (${response.data.customer.email})`)
      return true
    }
  } catch (error) {
    log.error(`Get profile failed: ${error.response?.data?.error || error.message}`)
    return false
  }
}

async function testUpdateProfile() {
  log.test('Testing Update Customer Profile...')
  try {
    const response = await axios.put(
      `http://localhost:4000/api/customers/profile`,
      {
        name: 'John Updated',
      },
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    )

    if (response.data.ok && response.data.customer.name === 'John Updated') {
      log.success(`Profile updated successfully`)
      return true
    }
  } catch (error) {
    log.error(`Update profile failed: ${error.response?.data?.error || error.message}`)
    return false
  }
}

async function testUnauthorizedAccess() {
  log.test('Testing Unauthorized Access...')
  try {
    await axios.get(`http://localhost:4000/api/customers/profile`, {
      headers: {
        Authorization: 'Bearer invalid-token',
      },
    })
    log.error('Should have rejected invalid token')
    return false
  } catch (error) {
    if (error.response?.status === 401) {
      log.success('Correctly rejected invalid token')
      return true
    }
    log.error(`Unexpected error: ${error.message}`)
    return false
  }
}

async function testForgotPassword() {
  log.test('Testing Forgot Password...')
  try {
    const response = await axios.post(`${BASE_URL}/auth/forgot-password`, {
      email: testCustomer.email,
    })

    if (response.data.ok) {
      log.success(`Password reset link sent to ${testCustomer.email}`)
      // In a real test, we'd retrieve the token from the database
      return true
    }
  } catch (error) {
    log.error(`Forgot password failed: ${error.response?.data?.error || error.message}`)
    return false
  }
}

async function testTokenRefresh() {
  log.test('Testing Token Refresh...')
  try {
    const response = await axios.post(
      `${BASE_URL}/auth/refresh`,
      {},
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    )

    if (response.data.ok && response.data.token) {
      authToken = response.data.token
      log.success(`Token refreshed successfully`)
      return true
    }
  } catch (error) {
    log.error(`Token refresh failed: ${error.response?.data?.error || error.message}`)
    return false
  }
}

async function testGetOrders() {
  log.test('Testing Get Customer Orders...')
  try {
    const response = await axios.get(`http://localhost:4000/api/customers/orders`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      params: {
        page: 1,
        limit: 10,
      },
    })

    if (response.data.ok) {
      log.success(`Retrieved ${response.data.orders?.length || 0} orders`)
      return true
    }
  } catch (error) {
    log.error(`Get orders failed: ${error.response?.data?.error || error.message}`)
    return false
  }
}

async function testLogout() {
  log.test('Testing Logout...')
  try {
    const response = await axios.post(
      `${BASE_URL}/auth/logout`,
      {},
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    )

    if (response.data.ok) {
      log.success(`Logout successful`)
      authToken = null
      return true
    }
  } catch (error) {
    log.error(`Logout failed: ${error.response?.data?.error || error.message}`)
    return false
  }
}

async function runAllTests() {
  console.log('\n' + '='.repeat(60))
  console.log('🧪 CUSTOMER AUTHENTICATION TEST SUITE')
  console.log('='.repeat(60) + '\n')

  const tests = [
    { name: 'Registration', fn: testRegistration },
    { name: 'Duplicate Email Prevention', fn: testDuplicateRegistration },
    { name: 'Password Strength Validation', fn: testWeakPassword },
    { name: 'Login', fn: testLogin },
    { name: 'Invalid Credentials', fn: testInvalidLogin },
    { name: 'Get Profile', fn: testGetProfile },
    { name: 'Update Profile', fn: testUpdateProfile },
    { name: 'Unauthorized Access', fn: testUnauthorizedAccess },
    { name: 'Forgot Password', fn: testForgotPassword },
    { name: 'Token Refresh', fn: testTokenRefresh },
    { name: 'Get Orders', fn: testGetOrders },
    { name: 'Logout', fn: testLogout },
  ]

  let passed = 0
  let failed = 0

  for (const test of tests) {
    try {
      const result = await test.fn()
      if (result) {
        passed++
      } else {
        failed++
      }
    } catch (error) {
      log.error(`Test "${test.name}" crashed: ${error.message}`)
      failed++
    }
    console.log()
  }

  console.log('='.repeat(60))
  console.log(`📊 RESULTS: ${passed} passed, ${failed} failed`)
  console.log('='.repeat(60) + '\n')

  process.exit(failed > 0 ? 1 : 0)
}

runAllTests().catch((error) => {
  log.error(`Test suite failed: ${error.message}`)
  process.exit(1)
})
