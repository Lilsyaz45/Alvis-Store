import { useState, useEffect } from 'react'
import { adminApi } from '../utils/api'

const cardStyle = {
  background: '#ffffff',
  borderRadius: '16px',
  border: '1px solid rgba(0,0,0,0.06)',
  padding: '24px',
  boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
}

function StockBar({ current, max = 30 }) {
  const pct = Math.min((current / max) * 100, 100)
  const color = current === 0 ? '#ef4444' : current < 5 ? '#f59e0b' : '#10b981'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%' }}>
      <div style={{ flex: 1, height: '6px', background: '#f3f4f6', borderRadius: '99px', overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: '99px', transition: 'width 0.5s ease' }} />
      </div>
      <span style={{
        fontSize: '13px', fontWeight: '700',
        color: current === 0 ? '#ef4444' : current < 5 ? '#d97706' : '#059669',
        minWidth: '24px', textAlign: 'right',
      }}>{current}</span>
    </div>
  )
}

export function StockPage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [editing, setEditing] = useState(null) // { key, value }
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchStock() }, [])

  async function fetchStock() {
    try {
      setLoading(true)
      const data = await adminApi.stock.list()
      setProducts(data.products || [])
    } catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  async function handleSave(productId, size, quantity) {
    try {
      setSaving(true)
      await adminApi.stock.bulk([{ product_id: productId, size, quantity, action: 'set' }])
      setEditing(null)
      fetchStock()
    } catch (err) { alert('Error: ' + err.message) }
    finally { setSaving(false) }
  }

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', gap: '12px' }}>
      <div style={{ width: '32px', height: '32px', border: '3px solid #e5e7eb', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )

  if (error) return (
    <div style={{ ...cardStyle, textAlign: 'center', padding: '40px' }}>
      <p style={{ color: '#dc2626', fontWeight: '600' }}>Failed to load stock</p>
    </div>
  )

  const lowStockCount = products.reduce((n, p) => n + (p.sizes || []).filter(s => s.stock < 5).length, 0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#111827', margin: 0, letterSpacing: '-0.5px' }}>Stock Management</h1>
          <p style={{ color: '#6b7280', fontSize: '14px', margin: '4px 0 0' }}>Monitor and update inventory levels</p>
        </div>
        {lowStockCount > 0 && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '8px 14px', borderRadius: '10px',
            background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)',
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
            <span style={{ color: '#d97706', fontSize: '13px', fontWeight: '600' }}>{lowStockCount} low stock alert{lowStockCount !== 1 ? 's' : ''}</span>
          </div>
        )}
      </div>

      {/* Product grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
        {products.map(product => {
          const totalStock = (product.sizes || []).reduce((s, sz) => s + (sz.stock || 0), 0)
          const hasLow = (product.sizes || []).some(s => s.stock < 5)
          return (
            <div key={product.id} style={{
              ...cardStyle,
              border: hasLow ? '1px solid rgba(245,158,11,0.25)' : '1px solid rgba(0,0,0,0.06)',
            }}>
              {/* Product header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                <div>
                  <h3 style={{ fontWeight: '700', fontSize: '15px', color: '#111827', margin: '0 0 4px' }}>{product.name}</h3>
                  <span style={{
                    display: 'inline-block', padding: '2px 8px', borderRadius: '6px',
                    background: '#f3f4f6', color: '#6b7280', fontSize: '12px', fontWeight: '500',
                  }}>{product.color}</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '20px', fontWeight: '800', color: '#111827' }}>{totalStock}</div>
                  <div style={{ fontSize: '11px', color: '#9ca3af' }}>total units</div>
                </div>
              </div>

              {/* Sizes */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {['S', 'M', 'L', 'XL'].map(size => {
                  const stockObj = product.sizes?.find(s => s.size === size)
                  const stock = stockObj?.stock ?? 0
                  const key = `${product.id}-${size}`
                  const isEditing = editing?.key === key

                  return (
                    <div key={size} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{
                        width: '28px', height: '28px', borderRadius: '7px',
                        background: '#f3f4f6', color: '#374151',
                        fontSize: '12px', fontWeight: '700', flexShrink: 0,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>{size}</span>

                      {isEditing ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1 }}>
                          <input
                            type="number" min="0"
                            value={editing.value}
                            onChange={e => setEditing({ ...editing, value: parseInt(e.target.value) || 0 })}
                            autoFocus
                            style={{
                              width: '64px', padding: '5px 8px',
                              border: '2px solid #6366f1', borderRadius: '8px',
                              fontSize: '13px', fontFamily: 'inherit', color: '#111', outline: 'none',
                            }}
                          />
                          <button onClick={() => handleSave(product.id, size, editing.value)} disabled={saving} style={{
                            padding: '5px 10px', background: '#6366f1', color: '#fff',
                            border: 'none', borderRadius: '7px', fontSize: '12px',
                            fontFamily: 'inherit', fontWeight: '600', cursor: 'pointer',
                          }}>Save</button>
                          <button onClick={() => setEditing(null)} style={{
                            padding: '5px 10px', background: '#f3f4f6', color: '#374151',
                            border: 'none', borderRadius: '7px', fontSize: '12px',
                            fontFamily: 'inherit', fontWeight: '500', cursor: 'pointer',
                          }}>✕</button>
                        </div>
                      ) : (
                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <StockBar current={stock} />
                          {stock < 5 && (
                            <span style={{ fontSize: '10px', fontWeight: '600', color: stock === 0 ? '#ef4444' : '#d97706', whiteSpace: 'nowrap' }}>
                              {stock === 0 ? '⚠ OUT' : '⚠ LOW'}
                            </span>
                          )}
                          <button
                            onClick={() => setEditing({ key, value: stock })}
                            style={{
                              padding: '4px 9px', background: 'transparent',
                              border: '1px solid #e5e7eb', borderRadius: '6px',
                              fontSize: '11px', color: '#6b7280', cursor: 'pointer',
                              fontFamily: 'inherit', flexShrink: 0,
                            }}
                          >Edit</button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
