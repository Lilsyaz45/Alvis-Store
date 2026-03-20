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

export function CustomerDashboard({ onViewOrders, onViewOrderDetails }) {
  const { customer, isAuthenticated } = useCustomer()
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalSpent: 0,
  })
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isAuthenticated) {
      fetchDashboardData()
    }
  }, [isAuthenticated])

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('authToken')
      const response = await axios.get('http://localhost:4000/api/customers/orders', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          page: 1,
          limit: 5,
        },
      })

      if (response.data.ok) {
        const orders = response.data.orders || []
        setRecentOrders(orders)

        const totalSpent = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0)
        setStats({
          totalOrders: response.data.pagination?.total || orders.length,
          totalSpent,
        })
      }
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err)
      setError('Failed to load dashboard data')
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
        <p>Please log in to view your dashboard</p>
      </div>
    )
  }

  if (loading) {
    return (
      <div style={{
        padding: '2rem',
        textAlign: 'center',
      }}>
        Loading dashboard...
      </div>
    )
  }

  return (
    <div style={{ padding: '2rem' }}>
      {/* Profile Section */}
      <div style={{
        marginBottom: '3rem',
        padding: '2rem',
        background: 'var(--gray-100)',
        border: '1px solid var(--gray-200)',
        borderRadius: '4px',
      }}>
        <h2 style={{
          fontSize: '1.25rem',
          fontWeight: '700',
          marginBottom: '1rem',
          textTransform: 'uppercase',
        }}>
          Welcome, {customer?.name}
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
        }}>
          <div>
            <div style={{
              fontSize: '0.75rem',
              fontWeight: '700',
              textTransform: 'uppercase',
              color: 'var(--gray-500)',
              marginBottom: '0.25rem',
            }}>
              Email
            </div>
            <div style={{ fontSize: '1rem' }}>{customer?.email}</div>
          </div>
          <div>
            <div style={{
              fontSize: '0.75rem',
              fontWeight: '700',
              textTransform: 'uppercase',
              color: 'var(--gray-500)',
              marginBottom: '0.25rem',
            }}>
              Member Since
            </div>
            <div style={{ fontSize: '1rem' }}>
              {formatDate(customer?.createdAt)}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1.5rem',
        marginBottom: '3rem',
      }}>
        <div style={{
          padding: '1.5rem',
          background: 'var(--white)',
          border: '1px solid var(--gray-200)',
          textAlign: 'center',
        }}>
          <div style={{
            fontSize: '2.5rem',
            fontWeight: '900',
            color: 'var(--black)',
            marginBottom: '0.5rem',
          }}>
            {stats.totalOrders}
          </div>
          <div style={{
            fontSize: '0.875rem',
            fontWeight: '700',
            textTransform: 'uppercase',
            color: 'var(--gray-500)',
            letterSpacing: '0.05em',
          }}>
            Total Orders
          </div>
        </div>

        <div style={{
          padding: '1.5rem',
          background: 'var(--white)',
          border: '1px solid var(--gray-200)',
          textAlign: 'center',
        }}>
          <div style={{
            fontSize: '2.5rem',
            fontWeight: '900',
            color: 'var(--black)',
            marginBottom: '0.5rem',
          }}>
            {formatMoney(stats.totalSpent)}
          </div>
          <div style={{
            fontSize: '0.875rem',
            fontWeight: '700',
            textTransform: 'uppercase',
            color: 'var(--gray-500)',
            letterSpacing: '0.05em',
          }}>
            Total Spent
          </div>
        </div>
      </div>

      {/* Recent Orders Section */}
      <div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
        }}>
          <h3 style={{
            fontSize: '1.25rem',
            fontWeight: '700',
            textTransform: 'uppercase',
          }}>
            Recent Orders
          </h3>
          {stats.totalOrders > 5 && (
            <button
              className="btn btn--ghost"
              onClick={onViewOrders}
              style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
            >
              View All
            </button>
          )}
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

        {recentOrders.length === 0 ? (
          <div style={{
            padding: '2rem',
            textAlign: 'center',
            background: 'var(--gray-100)',
            border: '1px solid var(--gray-200)',
            borderRadius: '4px',
          }}>
            <p style={{ color: 'var(--gray-500)' }}>No orders yet</p>
          </div>
        ) : (
          <div style={{
            border: '1px solid var(--gray-200)',
            borderRadius: '4px',
            overflow: 'hidden',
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
                {recentOrders.map((order, idx) => (
                  <tr
                    key={order.id}
                    style={{
                      borderBottom: idx < recentOrders.length - 1 ? '1px solid var(--gray-200)' : 'none',
                    }}
                  >
                    <td style={{ padding: '1rem', fontSize: '0.875rem' }}>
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
                        background: 'var(--gray-200)',
                        color: 'var(--gray-700)',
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
                        onClick={() => onViewOrderDetails?.(order.id)}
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
        )}
      </div>
    </div>
  )
}
