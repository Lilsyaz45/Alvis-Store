import { useState, useEffect } from 'react'
import { adminApi } from '../utils/api'
import toast from 'react-hot-toast'

const cardStyle = {
  background: '#ffffff',
  borderRadius: '16px',
  border: '1px solid rgba(0,0,0,0.06)',
  boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
  overflow: 'hidden',
}

const modalOverlayStyle = {
  position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
  background: 'rgba(15,17,23,0.7)', backdropFilter: 'blur(4px)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  zIndex: 1000, padding: '20px',
}

function CustomerDetailsModal({ customerId, onClose }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await adminApi.customers.get(customerId)
        setData(res)
      } catch (err) {
        toast.error('Failed to load customer details')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [customerId])

  if (loading) return (
    <div style={modalOverlayStyle}>
      <div style={{ ...cardStyle, width: '100%', maxWidth: '500px', height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: '24px', height: '24px', border: '2px solid #e5e7eb', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      </div>
    </div>
  )

  const { customer, orders } = data
  const totalSpent = orders.reduce((sum, o) => sum + (o.payment_status === 'completed' ? o.total_amount : 0), 0)

  return (
    <div style={modalOverlayStyle} onClick={onClose}>
      <div style={{ ...cardStyle, width: '100%', maxWidth: '650px', maxHeight: '85vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
        <div style={{ position: 'relative', height: '120px', background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
          <button onClick={onClose} style={{ position: 'absolute', top: '16px', right: '16px', background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
          
          <div style={{
            position: 'absolute', bottom: '-40px', left: '24px',
            width: '80px', height: '80px', borderRadius: '24px', border: '4px solid #fff',
            background: '#f3f4f6', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            {customer.profile_picture_url ? (
              <img src={customer.profile_picture_url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
            ) : (
              <span style={{ fontSize: '24px', fontWeight: '800', color: '#6366f1' }}>{customer.name[0]}</span>
            )}
          </div>
        </div>

        <div style={{ padding: '56px 24px 24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#111827', margin: 0 }}>{customer.name}</h2>
              <p style={{ fontSize: '14px', color: '#6b7280', margin: '4px 0 0' }}>{customer.email}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '12px', color: '#9ca3af', fontWeight: '600', textTransform: 'uppercase' }}>Total Spent</div>
              <div style={{ fontSize: '20px', fontWeight: '800', color: '#10b981' }}>${totalSpent.toFixed(2)}</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', margin: '24px 0' }}>
            <div style={{ background: '#f9fafb', padding: '12px', borderRadius: '12px', border: '1px solid #f3f4f6' }}>
              <div style={{ fontSize: '11px', color: '#9ca3af', fontWeight: '600' }}>Orders</div>
              <div style={{ fontSize: '16px', fontWeight: '700', color: '#111827' }}>{orders.length}</div>
            </div>
            <div style={{ background: '#f9fafb', padding: '12px', borderRadius: '12px', border: '1px solid #f3f4f6' }}>
              <div style={{ fontSize: '11px', color: '#9ca3af', fontWeight: '600' }}>Joined</div>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#111827' }}>{new Date(customer.created_at).toLocaleDateString()}</div>
            </div>
            <div style={{ background: '#f9fafb', padding: '12px', borderRadius: '12px', border: '1px solid #f3f4f6' }}>
              <div style={{ fontSize: '11px', color: '#9ca3af', fontWeight: '600' }}>Last Login</div>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#111827' }}>{customer.last_login ? new Date(customer.last_login).toLocaleDateString() : 'Never'}</div>
            </div>
          </div>

          <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#111827', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
            Order History
          </h3>
          
          <div style={{ border: '1px solid #f3f4f6', borderRadius: '12px', overflow: 'hidden' }}>
            {orders.length > 0 ? (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: '#f9fafb', borderBottom: '1px solid #f3f4f6' }}>
                    <th style={{ textAlign: 'left', padding: '10px 16px', color: '#6b7280', fontWeight: '600' }}>Order ID</th>
                    <th style={{ textAlign: 'left', padding: '10px 16px', color: '#6b7280', fontWeight: '600' }}>Total</th>
                    <th style={{ textAlign: 'center', padding: '10px 16px', color: '#6b7280', fontWeight: '600' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(o => (
                    <tr key={o.id} style={{ borderBottom: '1px solid #f9fafb' }}>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ fontWeight: '600', color: '#111827' }}>#{o.order_id}</div>
                        <div style={{ fontSize: '11px', color: '#9ca3af' }}>{new Date(o.created_at).toLocaleDateString()}</div>
                      </td>
                      <td style={{ padding: '12px 16px', fontWeight: '700' }}>${o.total_amount.toFixed(2)}</td>
                      <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                        <span style={{
                          padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: '700',
                          background: o.status === 'delivered' ? '#dcfce7' : o.status === 'pending' ? '#fef3c7' : '#f3f4f6',
                          color: o.status === 'delivered' ? '#166534' : o.status === 'pending' ? '#92400e' : '#374151',
                          textTransform: 'capitalize'
                        }}>{o.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div style={{ padding: '40px', textAlign: 'center', color: '#9ca3af' }}>No orders found for this customer.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export function CustomersPage() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedId, setSelectedId] = useState(null)

  useEffect(() => { fetchCustomers() }, [])

  async function fetchCustomers() {
    try {
      setLoading(true)
      const data = await adminApi.customers.list()
      setCustomers(data.customers || [])
    } catch (err) {
      toast.error('Failed to load customers')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#111827', margin: 0, letterSpacing: '-0.5px' }}>Customer Directory</h1>
        <p style={{ color: '#6b7280', fontSize: '14px', margin: '4px 0 0' }}>View and manage your registered user base</p>
      </div>

      {loading ? (
        <div style={cardStyle}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #f3f4f6', background: '#fafafa' }}>
                {['Customer', 'Joined', 'Orders', 'Total Spent', 'Actions'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '14px 16px', color: '#6b7280', fontWeight: '600', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3, 4, 5].map(i => (
                <tr key={i} style={{ borderBottom: '1px solid #f9fafb' }}>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div className="skeleton" style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#f3f4f6' }} />
                      <div style={{ flex: 1 }}>
                        <div className="skeleton" style={{ width: '100px', height: '14px', background: '#f3f4f6', borderRadius: '4px', marginBottom: '6px' }} />
                        <div className="skeleton" style={{ width: '140px', height: '10px', background: '#f3f4f6', borderRadius: '4px' }} />
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '16px' }}><div className="skeleton" style={{ width: '80px', height: '14px', background: '#f3f4f6', borderRadius: '4px' }} /></td>
                  <td style={{ padding: '16px' }}><div className="skeleton" style={{ width: '30px', height: '14px', background: '#f3f4f6', borderRadius: '4px' }} /></td>
                  <td style={{ padding: '16px' }}><div className="skeleton" style={{ width: '60px', height: '14px', background: '#f3f4f6', borderRadius: '4px' }} /></td>
                  <td style={{ padding: '16px' }}><div className="skeleton" style={{ width: '90px', height: '28px', background: '#f3f4f6', borderRadius: '8px' }} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          <style>{`
            .skeleton {
              position: relative; overflow: hidden;
            }
            .skeleton::after {
              content: ""; position: absolute; top: 0; left: 0; width: 100%; height: 100%;
              background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
              animation: shimmer 1.5s infinite;
            }
            @keyframes shimmer { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
          `}</style>
        </div>
      ) : (
        <div style={cardStyle}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #f3f4f6', background: '#fafafa' }}>
                {['Customer', 'Joined', 'Orders', 'Total Spent', 'Actions'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '14px 16px', color: '#6b7280', fontWeight: '600', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                ))}
            </tr>
            </thead>
            <tbody>
              {customers.map(c => (
                <tr key={c.id} style={{ borderBottom: '1px solid #f9fafb', transition: 'background 0.1s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(139,92,246,0.1))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1', fontWeight: '800' }}>
                        {c.name[0]}
                      </div>
                      <div>
                        <div style={{ fontWeight: '600', color: '#111827' }}>{c.name}</div>
                        <div style={{ fontSize: '11px', color: '#9ca3af' }}>{c.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '16px', color: '#374151' }}>{new Date(c.created_at).toLocaleDateString()}</td>
                  <td style={{ padding: '16px', fontWeight: '600' }}>{c.order_count}</td>
                  <td style={{ padding: '16px', fontWeight: '700', color: '#10b981' }}>${c.total_spent?.toFixed(2)}</td>
                  <td style={{ padding: '16px' }}>
                    <button onClick={() => setSelectedId(c.id)} style={{ padding: '6px 14px', background: '#f3f4f6', border: 'none', borderRadius: '8px', cursor: 'pointer', color: '#6366f1', fontWeight: '600', fontSize: '12px' }}>View History</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {customers.length === 0 && (
            <div style={{ padding: '60px', textAlign: 'center', color: '#9ca3af' }}>No customers registered yet.</div>
          )}
        </div>
      )}

      {selectedId && (
        <CustomerDetailsModal 
          customerId={selectedId} 
          onClose={() => setSelectedId(null)} 
        />
      )}
    </div>
  )
}
