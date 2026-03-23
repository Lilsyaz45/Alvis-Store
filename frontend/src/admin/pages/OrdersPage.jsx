import { useState, useEffect } from 'react'
import { adminApi } from '../utils/api'

const cardStyle = {
  background: '#ffffff',
  borderRadius: '16px',
  border: '1px solid rgba(0,0,0,0.06)',
  boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
  overflow: 'hidden',
}

const STATUS_COLORS = {
  pending: { bg: 'rgba(245,158,11,0.1)', color: '#d97706', dot: '#f59e0b' },
  confirmed: { bg: 'rgba(99,102,241,0.1)', color: '#4f46e5', dot: '#6366f1' },
  shipped: { bg: 'rgba(59,130,246,0.1)', color: '#2563eb', dot: '#3b82f6' },
  delivered: { bg: 'rgba(16,185,129,0.1)', color: '#059669', dot: '#10b981' },
  cancelled: { bg: 'rgba(239,68,68,0.1)', color: '#dc2626', dot: '#ef4444' },
  completed: { bg: 'rgba(16,185,129,0.1)', color: '#059669', dot: '#10b981' },
  paid: { bg: 'rgba(16,185,129,0.1)', color: '#059669', dot: '#10b981' },
  unpaid: { bg: 'rgba(245,158,11,0.1)', color: '#d97706', dot: '#f59e0b' },
}

function StatusBadge({ status }) {
  const s = STATUS_COLORS[status?.toLowerCase()] || { bg: '#f3f4f6', color: '#6b7280', dot: '#9ca3af' }
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '5px',
      padding: '3px 10px', borderRadius: '20px',
      background: s.bg, color: s.color,
      fontSize: '12px', fontWeight: '600', whiteSpace: 'nowrap',
    }}>
      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: s.dot, flexShrink: 0 }} />
      {status}
    </span>
  )
}

const STATUSES = ['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled']

export function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  useEffect(() => { fetchOrders() }, [filter])

  async function fetchOrders() {
    try {
      setLoading(true)
      const data = await adminApi.orders.list({ status: filter === 'all' ? '' : filter, limit: 100 })
      setOrders(data.orders || [])
    } catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  async function handleStatusUpdate(orderId, newStatus) {
    try {
      setUpdatingId(orderId)
      await adminApi.orders.updateStatus(orderId, newStatus)
      fetchOrders()
    } catch (err) { alert('Failed to update status: ' + err.message) }
    finally { setUpdatingId(null) }
  }

  const filtered = orders.filter(o =>
    !search || o.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
    o.order_id?.toLowerCase().includes(search.toLowerCase()) ||
    o.customer_email?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#111827', margin: 0, letterSpacing: '-0.5px' }}>Orders</h1>
          <p style={{ color: '#6b7280', fontSize: '14px', margin: '4px 0 0' }}>Manage and track all customer orders</p>
        </div>
        <button
          onClick={() => adminApi.orders.export && window.open('/api/admin/orders/export')}
          style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '9px 16px', background: '#f9fafb',
            border: '1px solid #e5e7eb', borderRadius: '10px',
            fontSize: '13px', fontWeight: '500', color: '#374151',
            cursor: 'pointer', fontFamily: 'inherit',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Export CSV
        </button>
      </div>

      {/* Filters + Search */}
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '6px', background: '#f3f4f6', padding: '4px', borderRadius: '12px' }}>
          {STATUSES.map(s => (
            <button key={s} onClick={() => setFilter(s)} style={{
              padding: '7px 14px', borderRadius: '9px', border: 'none', cursor: 'pointer',
              fontFamily: 'inherit', fontWeight: '500', fontSize: '13px',
              transition: 'all 0.15s', whiteSpace: 'nowrap',
              background: filter === s ? '#ffffff' : 'transparent',
              color: filter === s ? '#111827' : '#6b7280',
              boxShadow: filter === s ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
            }}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>

        <div style={{ flex: 1, position: 'relative', minWidth: '200px' }}>
          <svg style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, email, or order ID..."
            style={{
              width: '100%', padding: '9px 14px 9px 36px',
              background: '#ffffff', border: '1px solid #e5e7eb',
              borderRadius: '10px', fontSize: '13px',
              fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box',
              color: '#111827',
            }}
          />
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0', gap: '12px', alignItems: 'center' }}>
          <div style={{ width: '32px', height: '32px', border: '3px solid #e5e7eb', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      ) : error ? (
        <div style={{ ...cardStyle, padding: '32px', textAlign: 'center' }}>
          <p style={{ color: '#dc2626', fontWeight: '600' }}>Failed to load orders</p>
          <p style={{ color: '#6b7280', fontSize: '13px' }}>{error}</p>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ ...cardStyle, padding: '60px', textAlign: 'center' }}>
          <svg style={{ margin: '0 auto 16px', display: 'block', opacity: 0.3 }} width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="1.5">
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/>
          </svg>
          <p style={{ color: '#6b7280', fontWeight: '500' }}>No orders found</p>
        </div>
      ) : (
        <div style={cardStyle}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #f3f4f6', background: '#fafafa' }}>
                {['Order ID', 'Customer', 'Product', 'Amount', 'Status', 'Payment', 'Date', 'Action'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '12px 16px', color: '#6b7280', fontWeight: '600', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(order => (
                <tr key={order.id} style={{ borderBottom: '1px solid #f9fafb', transition: 'background 0.1s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '14px 16px', fontFamily: 'monospace', fontSize: '11px', color: '#6366f1', fontWeight: '600' }}>
                    {order.order_id?.slice(0, 16)}…
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ fontWeight: '600', color: '#111827' }}>{order.customer_name}</div>
                    <div style={{ fontSize: '11px', color: '#9ca3af' }}>{order.customer_email}</div>
                  </td>
                  <td style={{ padding: '14px 16px', color: '#374151' }}>{order.product_name || '—'}</td>
                  <td style={{ padding: '14px 16px', fontWeight: '700', color: '#111827' }}>${order.total_amount?.toFixed(2)}</td>
                  <td style={{ padding: '14px 16px' }}><StatusBadge status={order.status} /></td>
                  <td style={{ padding: '14px 16px' }}><StatusBadge status={order.payment_status} /></td>
                  <td style={{ padding: '14px 16px', color: '#9ca3af', fontSize: '12px', whiteSpace: 'nowrap' }}>
                    {new Date(order.created_at).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <select
                      value={order.status}
                      disabled={updatingId === order.order_id}
                      onChange={e => handleStatusUpdate(order.order_id, e.target.value)}
                      style={{
                        padding: '5px 8px', borderRadius: '8px',
                        border: '1px solid #e5e7eb', background: '#f9fafb',
                        fontSize: '12px', color: '#374151',
                        fontFamily: 'inherit', cursor: 'pointer',
                      }}
                    >
                      {['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map(s => (
                        <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p style={{ color: '#9ca3af', fontSize: '12px', textAlign: 'right', margin: 0 }}>
        Showing {filtered.length} of {orders.length} orders
      </p>
    </div>
  )
}
