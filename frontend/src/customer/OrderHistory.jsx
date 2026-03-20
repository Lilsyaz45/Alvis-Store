import { useState, useEffect } from 'react'
import axios from 'axios'
import { useCustomer } from './CustomerContext'

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function formatMoney(amount) {
  return `$${(amount / 100).toFixed(2)}`
}

export function OrderHistory({ onViewDetails }) {
  const { isAuthenticated } = useCustomer()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [sortBy, setSortBy] = useState('date')
  const [filterStatus, setFilterStatus] = useState('all')

  const LIMIT = 20

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrders()
    }
  }, [isAuthenticated, page, sortBy, filterStatus])

  const fetchOrders = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('authToken')
      
      const params = {
        page,
        limit: LIMIT,
      }

      if (filterStatus !== 'all') {
        params.status = filterStatus
      }

      const response = await axios.get('http://localhost:4000/api/customers/orders', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params,
      })

      if (response.data.ok) {
        let orders = response.data.orders || []

        // Sort orders
        if (sortBy === 'date') {
          orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        } else if (sortBy === 'amount-high') {
          orders.sort((a, b) => b.totalAmount - a.totalAmount)
        } else if (sortBy === 'amount-low') {
          orders.sort((a, b) => a.totalAmount - b.totalAmount)
        }

        setOrders(orders)
        setTotalPages(Math.ceil((response.data.pagination?.total || 0) / LIMIT))
        setError('')
      }
    } catch (err) {
      console.error('Failed to fetch orders:', err)
      setError('Failed to load orders')
    } finally {
      setLoading(false)
    }
  }

  if (!isAuthenticated) {
    return (
      <div style={{
        padding: '2rem',
        textAlign: 'center',
        background: 'var(--gray-100)',
        borderRadius: '4px',
      }}>
        <p>Please log in to view your orders</p>
      </div>
    )
  }

  return (
    <div style={{ padding: '2rem' }}>
      <h1 style={{
        fontSize: '1.5rem',
        fontWeight: '900',
        textTransform: 'uppercase',
        marginBottom: '2rem',
        letterSpacing: '-0.01em',
      }}>
        Order History
      </h1>

      {/* Filters */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem',
        marginBottom: '2rem',
      }}>
        <div className="field">
          <span className="field__label">Sort By</span>
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value)
              setPage(1)
            }}
          >
            <option value="date">Most Recent</option>
            <option value="amount-high">Highest Amount</option>
            <option value="amount-low">Lowest Amount</option>
          </select>
        </div>

        <div className="field">
          <span className="field__label">Filter by Status</span>
          <select
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value)
              setPage(1)
            }}
          >
            <option value="all">All Orders</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {error && (
        <div style={{
          padding: '1rem',
          background: '#fee2e2',
          border: '1px solid #fecaca',
          color: '#991b1b',
          fontSize: '0.875rem',
          borderRadius: '4px',
          marginBottom: '1rem',
        }}>
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          Loading orders...
        </div>
      ) : orders.length === 0 ? (
        <div style={{
          padding: '2rem',
          textAlign: 'center',
          background: 'var(--gray-100)',
          border: '1px solid var(--gray-200)',
          borderRadius: '4px',
        }}>
          <p style={{ color: 'var(--gray-500)' }}>No orders found</p>
        </div>
      ) : (
        <>
          <div style={{
            border: '1px solid var(--gray-200)',
            borderRadius: '4px',
            overflow: 'hidden',
            marginBottom: '2rem',
          }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
            }}>
              <thead>
                <tr style={{
                  background: 'var(--gray-100)',
                  borderBottom: '1px solid var(--gray-200)',
                }}>
                  <th style={{
                    padding: '1rem',
                    textAlign: 'left',
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    textTransform: 'uppercase',
                    color: 'var(--gray-600)',
                  }}>
                    Order ID
                  </th>
                  <th style={{
                    padding: '1rem',
                    textAlign: 'left',
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    textTransform: 'uppercase',
                    color: 'var(--gray-600)',
                  }}>
                    Date
                  </th>
                  <th style={{
                    padding: '1rem',
                    textAlign: 'left',
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    textTransform: 'uppercase',
                    color: 'var(--gray-600)',
                  }}>
                    Amount
                  </th>
                  <th style={{
                    padding: '1rem',
                    textAlign: 'left',
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    textTransform: 'uppercase',
                    color: 'var(--gray-600)',
                  }}>
                    Status
                  </th>
                  <th style={{
                    padding: '1rem',
                    textAlign: 'center',
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    textTransform: 'uppercase',
                    color: 'var(--gray-600)',
                  }}>
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order, idx) => (
                  <tr
                    key={order.id}
                    style={{
                      borderBottom: idx < orders.length - 1 ? '1px solid var(--gray-200)' : 'none',
                      cursor: 'pointer',
                      transition: 'background 0.2s',
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'var(--gray-50)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding: '1rem', fontSize: '0.875rem', fontWeight: '700' }}>
                      {order.orderId}
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.875rem' }}>
                      {formatDate(order.createdAt)}
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.875rem', fontWeight: '700' }}>
                      {formatMoney(order.totalAmount)}
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.875rem' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '0.25rem 0.75rem',
                        background: getStatusColor(order.status),
                        color: 'var(--white)',
                        fontSize: '0.75rem',
                        fontWeight: '700',
                        textTransform: 'capitalize',
                        borderRadius: '2px',
                      }}>
                        {order.status}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                      <button
                        className="btn btn--ghost"
                        onClick={() => onViewDetails?.(order.id)}
                        style={{
                          padding: '0.25rem 0.75rem',
                          fontSize: '0.75rem',
                        }}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '0.5rem',
              flexWrap: 'wrap',
            }}>
              <button
                className="btn btn--ghost"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
              >
                Previous
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  className={`btn ${page === p ? 'btn--primary' : 'btn--ghost'}`}
                  onClick={() => setPage(p)}
                  style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                >
                  {p}
                </button>
              ))}

              <button
                className="btn btn--ghost"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function getStatusColor(status) {
  const colors = {
    pending: '#f59e0b',
    processing: '#3b82f6',
    shipped: '#8b5cf6',
    delivered: '#22c55e',
    cancelled: '#ef4444',
  }
  return colors[status] || '#6b7280'
}
