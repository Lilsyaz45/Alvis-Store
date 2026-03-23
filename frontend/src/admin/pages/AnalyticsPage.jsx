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
  pending: '#f59e0b', confirmed: '#6366f1',
  shipped: '#3b82f6', delivered: '#10b981',
  cancelled: '#ef4444',
}

function MetricCard({ title, value, subtitle, gradient, icon }) {
  return (
    <div style={{ ...cardStyle, padding: '20px 22px', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: gradient }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ color: '#6b7280', fontSize: '12px', fontWeight: '500', margin: '0 0 8px' }}>{title}</p>
          <p style={{ color: '#111827', fontSize: '26px', fontWeight: '800', margin: '0 0 4px', letterSpacing: '-0.5px' }}>{value}</p>
          <p style={{ color: '#9ca3af', fontSize: '11px', margin: 0 }}>{subtitle}</p>
        </div>
        <div style={{
          width: '38px', height: '38px', borderRadius: '10px',
          background: gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.85,
        }}>{icon}</div>
      </div>
    </div>
  )
}

export function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => { fetchAnalytics() }, [])
  async function fetchAnalytics() {
    try { setAnalytics(await adminApi.analytics.get()) }
    catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', gap: '12px' }}>
      <div style={{ width: '32px', height: '32px', border: '3px solid #e5e7eb', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )

  if (error || !analytics) return (
    <div style={{ ...cardStyle, textAlign: 'center', padding: '40px' }}>
      <p style={{ color: '#dc2626', fontWeight: '600' }}>{error || 'No data available'}</p>
    </div>
  )

  const totalOrders = analytics.orders.reduce((s, o) => s + o.count, 0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#111827', margin: 0, letterSpacing: '-0.5px' }}>Analytics</h1>
        <p style={{ color: '#6b7280', fontSize: '14px', margin: '4px 0 0' }}>Detailed insights and performance metrics</p>
      </div>

      {/* Revenue Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px' }}>
        <MetricCard title="Total Revenue" value={`$${analytics.revenue.total.toFixed(2)}`} subtitle="All time" gradient="linear-gradient(135deg, #6366f1, #8b5cf6)"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>} />
        <MetricCard title="This Month" value={`$${analytics.revenue.month.toFixed(2)}`} subtitle="30 days" gradient="linear-gradient(135deg, #10b981, #059669)"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>} />
        <MetricCard title="This Week" value={`$${analytics.revenue.week.toFixed(2)}`} subtitle="7 days" gradient="linear-gradient(135deg, #f59e0b, #d97706)"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>} />
        <MetricCard title="Today" value={`$${analytics.revenue.day.toFixed(2)}`} subtitle="24 hours" gradient="linear-gradient(135deg, #ef4444, #dc2626)"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>} />
      </div>

      {/* Two column: order status + top sizes */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
        {/* Order Status */}
        <div style={cardStyle}>
          <h2 style={{ fontWeight: '700', fontSize: '15px', color: '#111827', margin: '0 0 20px' }}>Order Status Distribution</h2>
          {analytics.orders.length === 0
            ? <p style={{ color: '#9ca3af', textAlign: 'center', padding: '20px 0', fontSize: '14px' }}>No orders yet</p>
            : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {analytics.orders.map(stat => {
                  const pct = totalOrders > 0 ? (stat.count / totalOrders) * 100 : 0
                  const color = STATUS_COLORS[stat.status] || '#9ca3af'
                  return (
                    <div key={stat.status}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '7px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: color, display: 'inline-block' }} />
                          <span style={{ fontSize: '13px', color: '#374151', fontWeight: '500', textTransform: 'capitalize' }}>{stat.status}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontSize: '12px', color: '#9ca3af' }}>{pct.toFixed(0)}%</span>
                          <span style={{ fontSize: '13px', fontWeight: '700', color: '#111827' }}>{stat.count}</span>
                        </div>
                      </div>
                      <div style={{ height: '6px', background: '#f3f4f6', borderRadius: '99px', overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: '99px', transition: 'width 0.7s ease' }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            )
          }
        </div>

        {/* Top Sizes */}
        <div style={cardStyle}>
          <h2 style={{ fontWeight: '700', fontSize: '15px', color: '#111827', margin: '0 0 20px' }}>Top Selling Sizes</h2>
          {analytics.topSizes.length === 0
            ? <p style={{ color: '#9ca3af', textAlign: 'center', padding: '20px 0', fontSize: '14px' }}>No sales data yet</p>
            : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {analytics.topSizes.map((size, i) => {
                  const maxQty = analytics.topSizes[0]?.total_quantity || 1
                  const pct = (size.total_quantity / maxQty) * 100
                  return (
                    <div key={size.size} style={{
                      padding: '12px 14px', borderRadius: '10px',
                      background: i === 0 ? 'linear-gradient(135deg, rgba(99,102,241,0.06), rgba(139,92,246,0.04))' : '#f9fafb',
                      border: i === 0 ? '1px solid rgba(99,102,241,0.12)' : '1px solid #f3f4f6',
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '7px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{
                            width: '22px', height: '22px', borderRadius: '6px', fontSize: '10px', fontWeight: '700',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            background: i === 0 ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : '#e5e7eb',
                            color: i === 0 ? '#fff' : '#6b7280',
                          }}>#{i + 1}</span>
                          <span style={{ fontWeight: '600', color: '#111827', fontSize: '14px' }}>Size {size.size}</span>
                        </div>
                        <span style={{ fontWeight: '700', color: '#6366f1', fontSize: '14px' }}>{size.total_quantity}</span>
                      </div>
                      <div style={{ height: '4px', background: '#e5e7eb', borderRadius: '99px', overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: i === 0 ? 'linear-gradient(90deg,#6366f1,#8b5cf6)' : '#d1d5db', borderRadius: '99px', transition: 'width 0.7s ease' }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            )
          }
        </div>
      </div>

      {/* Top Products */}
      <div style={cardStyle}>
        <h2 style={{ fontWeight: '700', fontSize: '15px', color: '#111827', margin: '0 0 20px' }}>Top Selling Products</h2>
        {analytics.topProducts.length === 0
          ? <p style={{ color: '#9ca3af', textAlign: 'center', padding: '20px 0', fontSize: '14px' }}>No sales data yet</p>
          : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '12px' }}>
              {analytics.topProducts.map((p, i) => (
                <div key={i} style={{
                  padding: '16px', borderRadius: '12px',
                  background: i === 0 ? 'linear-gradient(135deg, rgba(99,102,241,0.08), rgba(139,92,246,0.05))' : '#f9fafb',
                  border: i === 0 ? '1px solid rgba(99,102,241,0.15)' : '1px solid #f3f4f6',
                  display: 'flex', alignItems: 'center', gap: '12px',
                }}>
                  <div style={{
                    width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
                    background: i === 0 ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : '#e5e7eb',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: i === 0 ? '#fff' : '#6b7280', fontSize: '14px', fontWeight: '800',
                  }}>#{i + 1}</div>
                  <div style={{ overflow: 'hidden' }}>
                    <p style={{ fontWeight: '600', color: '#111827', fontSize: '13px', margin: '0 0 2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</p>
                    <p style={{ color: '#9ca3af', fontSize: '12px', margin: 0 }}>{p.color} · {p.total_quantity} units</p>
                  </div>
                </div>
              ))}
            </div>
          )
        }
      </div>
    </div>
  )
}
