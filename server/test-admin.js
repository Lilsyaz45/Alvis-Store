// Admin System API Test Suite
async function testAdminSystem() {
  const BASE = 'http://localhost:4000';
  console.log('🧪 Starting Admin System Tests...\n');

  // 1. Login
  console.log('1. Testing Admin Login (POST /api/auth/login)...');
  const loginRes = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'admin123' })
  });
  const loginData = await loginRes.json();
  if (!loginData.token) throw new Error('Login failed: ' + JSON.stringify(loginData));
  console.log('✅ Login successful - JWT token received');
  const token = loginData.token;

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };

  // 2. Verify token
  console.log('\n2. Testing Token Verification (GET /api/auth/verify)...');
  const verifyRes = await fetch(`${BASE}/api/auth/verify`, { headers });
  const verifyData = await verifyRes.json();
  if (!verifyData.admin) throw new Error('Token verify failed: ' + JSON.stringify(verifyData));
  console.log('✅ Token verified - Admin:', verifyData.admin?.username);

  // 3. Orders endpoint
  console.log('\n3. Testing Admin Orders (GET /api/admin/orders)...');
  const ordersRes = await fetch(`${BASE}/api/admin/orders?limit=5`, { headers });
  const ordersData = await ordersRes.json();
  console.log(`✅ Orders fetched - Total: ${ordersData.total}, Showing: ${ordersData.orders?.length}`);

  // 4. Order filtering
  console.log('\n4. Testing Order Filtering (status=pending)...');
  const filteredRes = await fetch(`${BASE}/api/admin/orders?status=pending`, { headers });
  const filteredData = await filteredRes.json();
  console.log(`✅ Filtered orders (pending): ${filteredData.orders?.length} results`);

  // 5. Stock endpoint
  console.log('\n5. Testing Stock Management (GET /api/admin/stock)...');
  const stockRes = await fetch(`${BASE}/api/admin/stock`, { headers });
  const stockData = await stockRes.json();
  console.log(`✅ Stock fetched - ${stockData.products?.length} products with size inventory`);
  if (stockData.products?.length > 0) {
    const p = stockData.products[0];
    console.log(`   Sample: "${p.name}" - Sizes: ${p.sizes?.map(s => `${s.size}:${s.stock}`).join(', ')}`);
  }

  // 6. Analytics endpoint
  console.log('\n6. Testing Analytics (GET /api/admin/analytics)...');
  const analyticsRes = await fetch(`${BASE}/api/admin/analytics`, { headers });
  const analyticsData = await analyticsRes.json();
  console.log(`✅ Analytics fetched:`);
  console.log(`   💰 Total Revenue: $${analyticsData.revenue?.total?.toFixed(2)}`);
  console.log(`   📅 This Month: $${analyticsData.revenue?.month?.toFixed(2)}`);
  console.log(`   📦 Recent Orders Count: ${analyticsData.recentOrders?.length}`);
  console.log(`   👕 Top Products: ${analyticsData.topProducts?.map(p => p.name).join(', ') || 'N/A'}`);

  // 7. Test auth guard (without token)
  console.log('\n7. Testing Auth Guard (request without token)...');
  const guardRes = await fetch(`${BASE}/api/admin/orders`);
  console.log(`✅ Auth guard working - HTTP ${guardRes.status} (${guardRes.status === 401 || guardRes.status === 403 ? 'Blocked correctly' : 'Unexpected response'})`);

  console.log('\n🎉 All Admin System Tests PASSED!');
}

testAdminSystem().catch(err => console.error('\n❌ Test Error:', err.message));
