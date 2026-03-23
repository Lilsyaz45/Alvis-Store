import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useAuth } from './AuthContext'
import { apiUrl } from '../config/api'

const OrderContext = createContext()

export function OrderProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Fetch orders when auth changes to true
  useEffect(() => {
    if (isAuthenticated) {
      fetchOrders()
    } else {
      setOrders([])
    }
  }, [isAuthenticated])

  const fetchOrders = useCallback(async () => {
    const token = localStorage.getItem('authToken')
    if (!token) return

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(apiUrl('/api/customers/orders'), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()
      if (data.ok) {
        setOrders(data.orders || [])
      } else {
        setError(data.error || 'Failed to fetch orders')
      }
    } catch (err) {
      console.error('Failed to fetch orders:', err)
      setError('Network error: failed to fetch orders')
    } finally {
      setLoading(false)
    }
  }, [])

  const getOrderById = useCallback(async (orderId) => {
    // Try to find it locally first
    const localOrder = orders.find(o => o.order_id === orderId)
    if (localOrder) return localOrder

    // If not found (e.g., navigated directly), fetch from API
    const token = localStorage.getItem('authToken')
    if (!token) return null

    try {
      const response = await fetch(apiUrl(`/api/customers/orders/${orderId}`), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()
      if (data.ok) {
        return data.order
      }
      return null
    } catch (err) {
      console.error('Failed to fetch order details:', err)
      return null
    }
  }, [orders])

  const filterOrders = useCallback((status = 'all', dateRange = 'all') => {
    let filtered = [...orders]

    // Status filter
    if (status !== 'all') {
      filtered = filtered.filter(o => o.status === status)
    }

    // Date range filter
    if (dateRange !== 'all') {
      const now = new Date()
      filtered = filtered.filter(o => {
        const orderDate = new Date(o.created_at)
        const diffDays = (now - orderDate) / (1000 * 60 * 60 * 24)
        
        switch (dateRange) {
          case '30days': return diffDays <= 30
          case '6months': return diffDays <= 180
          case '1year': return diffDays <= 365
          default: return true
        }
      })
    }

    return filtered
  }, [orders])

  const value = {
    orders,
    loading,
    error,
    fetchOrders,
    getOrderById,
    filterOrders
  }

  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  )
}

export function useOrder() {
  const context = useContext(OrderContext)
  if (!context) {
    throw new Error('useOrder must be used within OrderProvider')
  }
  return context
}
