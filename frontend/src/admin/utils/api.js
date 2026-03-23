const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

export async function apiCall(endpoint, options = {}) {
  const token = localStorage.getItem('adminToken')
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  })

  if (response.status === 401) {
    localStorage.removeItem('adminToken')
    window.location.href = '/admin/login'
  }

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error || 'API request failed')
  }

  return data
}

export const adminApi = {
  auth: {
    login: (username, password) => apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    }),
    logout: () => apiCall('/auth/logout', { method: 'POST' }),
    verify: () => apiCall('/auth/verify')
  },
  orders: {
    list: (params) => apiCall(`/admin/orders?${new URLSearchParams(params)}`),
    updateStatus: (orderId, status) => apiCall(`/admin/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    }),
    export: (params) => fetch(`${API_BASE}/admin/orders/export?${new URLSearchParams(params)}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` }
    })
  },
  products: {
    list: () => apiCall('/admin/products'),
    create: (data) => apiCall('/admin/products', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => apiCall(`/admin/products/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id) => apiCall(`/admin/products/${id}`, { method: 'DELETE' })
  },
  customers: {
    list: () => apiCall('/admin/customers'),
    get: (id) => apiCall(`/admin/customers/${id}`)
  },
  stock: {
    list: () => apiCall('/admin/stock'),
    history: (params) => apiCall(`/admin/stock/history?${new URLSearchParams(params)}`),
    bulk: (updates) => apiCall('/admin/stock/bulk', {
      method: 'POST',
      body: JSON.stringify({ updates })
    })
  },
  analytics: {
    get: () => apiCall('/admin/analytics')
  },
  audit: {
    list: () => apiCall('/admin/audit-logs')
  }
}
