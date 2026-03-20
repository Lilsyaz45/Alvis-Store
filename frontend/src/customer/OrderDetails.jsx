import { useState, useEffect } from 'react'
import axios from 'axios'

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatMoney(amount) {
  return `$${(amount / 100).toFixed(2)}`
}

export function OrderDetails({ orderId, onBack }) {
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchOrderDetails()
  }, [orderId])

  const fetchOrderDetails = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('authToken')
      
      const response = await axios.get(
        `http://localhost:4000/api/customers/orders/${orderId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (response.data.ok) {
        setOrder(response.data.order)
        setError('')
      }
    } catch (err) {
      console.error('Failed to fetch order details:', err)
      setError('Failed to load order details')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        Loading order details...
      </div>
    )
  }

  if (error || !order) {
    return (
      <div style={{ padding: '2rem' }}>
        <button
          className="btn btn--ghost"
          onClick={onBack}
          style={{ marginBottom: '1rem' }}
        >
          ← Back
        </button>
        <div style={{
          padding: '1rem',
          background: '#fee2e2',
          border: '1px solid #fecaca',
          color: '#991b1b',
          fontSize: '0.875rem',
          borderRadius: '4px',
        }}>
          {error || 'Order not found'}
        </div>
      </div>
    )
  }

  return (
    <div style={{ padding: '2rem' }}>
      <button
        className="btn btn--ghost"
        onClick={onBack}
        style={{ marginBottom: '2rem' }}
      >
        ← Back to Orders
      </button>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '2rem',
        marginBottom: '2rem',
      }}>
        {/* Order Info */}
        <div style={{
          padding: '1.5rem',
          background: 'var(--gray-100)',
          border: '1px solid var(--gray-200)',
          borderRadius: '4px',
        }}>
          <h3 style={{
            fontSize: '0.875rem',
            fontWeight: '700',
            textTransform: 'uppercase',
            color: 'var(--gray-600)',
            marginBottom: '1rem',
            letterSpacing: '0.05em',
          }}>
            Order Information
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div>
              <div style={{
                fontSize: '0.75rem',
                fontWeight: '700',
                textTransform: 'uppercase',
                color: 'var(--gray-500)',
                marginBottom: '0.25rem',
              }}>
                Order ID
              </div>
              <div style={{ fontSize: '1rem', fontWeight: '700' }}>
                {order.orderId}
              </div>
            </div>
            <div>
              <div style={{
                fontSize: '0.75rem',
                fontWeight: '700',
                textTransform: 'uppercase',
                color: 'var(--gray-500)',
                marginBottom: '0.25rem',
              }}>
                Order Date
              </div>
              <div style={{ fontSize: '0.875rem' }}>
                {formatDate(order.createdAt)}
              </div>
            </div>
            <div>
              <div style={{
                fontSize: '0.75rem',
                fontWeight: '700',
                textTransform: 'uppercase',
                color: 'var(--gray-500)',
                marginBottom: '0.25rem',
              }}>
                Total Amount
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: '900' }}>
                {formatMoney(order.totalAmount)}
              </div>
            </div>
          </div>
        </div>

        {/* Status */}
        <div style={{
          padding: '1.5rem',
          background: 'var(--gray-100)',
          border: '1px solid var(--gray-200)',
          borderRadius: '4px',
        }}>
          <h3 style={{
            fontSize: '0.875rem',
            fontWeight: '700',
            textTransform: 'uppercase',
            color: 'var(--gray-600)',
            marginBottom: '1rem',
            letterSpacing: '0.05em',
          }}>
            Current Status
          </h3>
          <div style={{
            display: 'inline-block',
            padding: '0.5rem 1rem',
            background: getStatusColor(order.status),
            color: 'var(--white)',
            fontSize: '0.875rem',
            fontWeight: '700',
            textTransform: 'capitalize',
            borderRadius: '4px',
            marginBottom: '1rem',
          }}>
            {order.status}
          </div>
          <div style={{
            fontSize: '0.75rem',
            fontWeight: '700',
            textTransform: 'uppercase',
            color: 'var(--gray-500)',
            marginBottom: '0.25rem',
          }}>
            Status Updated
          </div>
          <div style={{ fontSize: '0.875rem' }}>
            {formatDate(order.updatedAt)}
          </div>
        </div>
      </div>

      {/* Items */}
      <div style={{
        marginBottom: '2rem',
        padding: '1.5rem',
        background: 'var(--white)',
        border: '1px solid var(--gray-200)',
        borderRadius: '4px',
      }}>
        <h3 style={{
          fontSize: '1rem',
          fontWeight: '700',
          textTransform: 'uppercase',
          marginBottom: '1rem',
          letterSpacing: '-0.01em',
        }}>
          Order Items
        </h3>
        {order.items && order.items.length > 0 ? (
          <div style={{
            display: 'grid',
            gap: '1rem',
          }}>
            {order.items.map((item, idx) => (
              <div
                key={idx}
                style={{
                  padding: '1rem',
                  background: 'var(--gray-50)',
                  border: '1px solid var(--gray-200)',
                  borderRadius: '4px',
                  display: 'grid',
                  gridTemplateColumns: '1fr auto',
                  gap: '1rem',
                }}
              >
                <div>
                  <div style={{
                    fontSize: '0.875rem',
                    fontWeight: '700',
                    marginBottom: '0.25rem',
                  }}>
                    {item.productName || 'Product'}
                  </div>
                  <div style={{
                    fontSize: '0.75rem',
                    color: 'var(--gray-500)',
                  }}>
                    Size: {item.size} • Qty: {item.quantity}
                  </div>
                </div>
                <div style={{
                  textAlign: 'right',
                  fontWeight: '700',
                }}>
                  {formatMoney(item.price * item.quantity)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ color: 'var(--gray-500)' }}>No items in this order</div>
        )}
      </div>

      {/* Shipping Address */}
      {order.shippingAddress && (
        <div style={{
          marginBottom: '2rem',
          padding: '1.5rem',
          background: 'var(--white)',
          border: '1px solid var(--gray-200)',
          borderRadius: '4px',
        }}>
          <h3 style={{
            fontSize: '1rem',
            fontWeight: '700',
            textTransform: 'uppercase',
            marginBottom: '1rem',
            letterSpacing: '-0.01em',
          }}>
            Shipping Address
          </h3>
          <div style={{
            fontSize: '0.875rem',
            lineHeight: '1.6',
            color: 'var(--gray-700)',
          }}>
            <div>{order.shippingAddress.name}</div>
            <div>{order.shippingAddress.street}</div>
            <div>
              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zip}
            </div>
            <div>{order.shippingAddress.country}</div>
          </div>
        </div>
      )}

      {/* Status History */}
      {order.statusHistory && order.statusHistory.length > 0 && (
        <div style={{
          padding: '1.5rem',
          background: 'var(--white)',
          border: '1px solid var(--gray-200)',
          borderRadius: '4px',
        }}>
          <h3 style={{
            fontSize: '1rem',
            fontWeight: '700',
            textTransform: 'uppercase',
            marginBottom: '1rem',
            letterSpacing: '-0.01em',
          }}>
            Status History
          </h3>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}>
            {order.statusHistory.map((entry, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  gap: '1rem',
                  paddingBottom: idx < order.statusHistory.length - 1 ? '1rem' : '0',
                  borderBottom: idx < order.statusHistory.length - 1 ? '1px solid var(--gray-200)' : 'none',
                }}
              >
                <div style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  background: getStatusColor(entry.status),
                  marginTop: '0.25rem',
                  flexShrink: 0,
                }} />
                <div style={{ flex: 1 }}>
                  <div style={{
                    fontSize: '0.875rem',
                    fontWeight: '700',
                    textTransform: 'capitalize',
                    marginBottom: '0.25rem',
                  }}>
                    {entry.status}
                  </div>
                  <div style={{
                    fontSize: '0.75rem',
                    color: 'var(--gray-500)',
                  }}>
                    {formatDate(entry.changedAt)}
                  </div>
                  {entry.notes && (
                    <div style={{
                      fontSize: '0.75rem',
                      color: 'var(--gray-600)',
                      marginTop: '0.25rem',
                    }}>
                      {entry.notes}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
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
