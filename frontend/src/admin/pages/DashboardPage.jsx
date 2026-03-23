import { useState, useEffect } from 'react'
import { adminApi } from '../utils/api'

const cardStyle = {
  background: '#ffffff',
  borderRadius: '16px',
  border: '1px solid rgba(0,0,0,0.06)',
  padding: '24px',
  boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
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
      fontSize: '12px', fontWeight: '600',
    }}>
      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: s.dot, flexShrink: 0 }} />
      {status}
    </span>
  )
}

function MetricCard({ title, value, subtitle, gradient, icon }) {
  return (
    <div style={{
      ...cardStyle, padding: '22px 24px',
      position: 'relative', overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '3px',
        background: gradient,
      }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ color: '#6b7280', fontSize: '13px', fontWeight: '500', margin: '0 0 10px' }}>{title}</p>
          <p style={{ color: '#111827', fontSize: '28px', fontWeight: '800', margin: '0 0 4px', letterSpacing: '-0.5px' }}>{value}</p>
          <p style={{ color: '#9ca3af', fontSize: '12px', margin: 0 }}>{subtitle}</p>
        </div>
        <div style={{
          width: '42px', height: '42px', borderRadius: '12px',
          background: gradient, display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: 0.85, flexShrink: 0,
        }}>
          {icon}
        </div>
      </div>
    </div>
  )
}

export function DashboardPage() {
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => { fetchAnalytics() }, [])
  async function fetchAnalytics() {
    try {
      setAnalytics(await adminApi.analytics.get())
    } catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: '16px' }}>
      <div style={{ width: '40px', height: '40px', border: '3px solid #e5e7eb', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <p style={{ color: '#9ca3af', fontSize: '14px' }}>Loading dashboard...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )

  if (error) return (
    <div style={{ ...cardStyle, textAlign: 'center', padding: '40px' }}>
      <p style={{ color: '#dc2626', fontWeight: '600' }}>Failed to load dashboard</p>
      <p style={{ color: '#6b7280', fontSize: '13px', marginTop: '8px' }}>{error}</p>
    </div>
  )

  if (!analytics) return null

  const totalOrders = analytics.orders.reduce((s, o) => s + o.count, 0)
  const pendingCount = analytics.orders.find(o => o.status === 'pending')?.count || 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Page Header */}
      <div>
        <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#111827', margin: 0, letterSpacing: '-0.5px' }}>
          Welcome back, {analytics?.adminUsername || 'Admin'} 👋
        </h1>
        <p style={{ color: '#6b7280', fontSize: '14px', margin: '6px 0 0' }}>Here's what's happening in your store today.</p>
      </div>

      {/* Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        <MetricCard title="Total Revenue" value={`$${analytics.revenue.total.toFixed(2)}`} subtitle="All time" gradient="linear-gradient(135deg, #6366f1, #8b5cf6)"
          icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>} />
        <MetricCard title="This Month" value={`$${analytics.revenue.month.toFixed(2)}`} subtitle="Last 30 days" gradient="linear-gradient(135deg, #10b981, #059669)"
          icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>} />
        <MetricCard title="Total Orders" value={totalOrders} subtitle="All time" gradient="linear-gradient(135deg, #f59e0b, #d97706)"
          icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/></svg>} />
        <MetricCard title="Pending Orders" value={pendingCount} subtitle="Awaiting action" gradient="linear-gradient(135deg, #ef4444, #dc2626)"
          icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>} />
      </div>

      {/* Two columns */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        {/* Order Status Breakdown */}
        <div style={cardStyle}>
          <h2 style={{ fontWeight: '700', fontSize: '15px', color: '#111827', margin: '0 0 20px' }}>Order Status Breakdown</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {analytics.orders.map(stat => {
              const pct = totalOrders > 0 ? (stat.count / totalOrders) * 100 : 0
              const c = STATUS_COLORS[stat.status] || STATUS_COLORS.pending
              return (
                <div key={stat.status}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: c.dot, display: 'inline-block' }} />
                      <span style={{ fontSize: '13px', color: '#374151', fontWeight: '500', textTransform: 'capitalize' }}>{stat.status}</span>
                    </div>
                    <span style={{ fontSize: '13px', fontWeight: '700', color: '#111827' }}>{stat.count}</span>
                  </div>
                  <div style={{ height: '6px', background: '#f3f4f6', borderRadius: '99px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: c.dot, borderRadius: '99px', transition: 'width 0.6s ease' }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Top Sizes */}
        <div style={cardStyle}>
          <h2 style={{ fontWeight: '700', fontSize: '15px', color: '#111827', margin: '0 0 20px' }}>Top Selling Sizes</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {analytics.topSizes.length === 0
              ? <p style={{ color: '#9ca3af', fontSize: '14px', textAlign: 'center', padding: '24px 0' }}>No sales data yet</p>
              : analytics.topSizes.map((size, i) => (
                <div key={size.size} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '10px 14px', borderRadius: '10px',
                  background: i === 0 ? 'rgba(99,102,241,0.06)' : '#f9fafb',
                  border: i === 0 ? '1px solid rgba(99,102,241,0.12)' : '1px solid transparent',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{
                      width: '28px', height: '28px', borderRadius: '8px', fontSize: '11px', fontWeight: '700',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: i === 0 ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : '#e5e7eb',
                      color: i === 0 ? '#fff' : '#6b7280',
                    }}>#{i + 1}</span>
                    <span style={{ fontWeight: '600', color: '#111827', fontSize: '14px' }}>Size {size.size}</span>
                  </div>
                  <span style={{ fontWeight: '700', color: '#6366f1', fontSize: '14px' }}>{size.total_quantity} units</span>
                </div>
              ))
            }
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ fontWeight: '700', fontSize: '15px', color: '#111827', margin: 0 }}>Recent Orders</h2>
          <span style={{ fontSize: '12px', color: '#9ca3af' }}>Last 10 orders</span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #f3f4f6' }}>
                {['Order ID', 'Customer', 'Amount', 'Payment', 'Date'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '10px 12px', color: '#6b7280', fontWeight: '600', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {analytics.recentOrders.map(order => (
                <tr key={order.id} style={{ borderBottom: '1px solid #f9fafb', transition: 'background 0.1s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '12px', fontFamily: 'monospace', fontSize: '12px', color: '#6366f1', fontWeight: '600' }}>{order.order_id?.slice(0, 18)}…</td>
                  <td style={{ padding: '12px', color: '#111827', fontWeight: '500' }}>{order.customer_name}</td>
                  <td style={{ padding: '12px', fontWeight: '700', color: '#111827' }}>${order.total_amount?.toFixed(2)}</td>
                  <td style={{ padding: '12px' }}><StatusBadge status={order.payment_status} /></td>
                  <td style={{ padding: '12px', color: '#9ca3af', fontSize: '12px', whiteSpace: 'nowrap' }}>{new Date(order.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
