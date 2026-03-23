import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useOrder } from '../../contexts/OrderContext'
import { NavBar } from '../../components/NavBar'
import { Footer } from '../../components/Footer'
import { COLLECTION } from '../../data/collection'
import { OrderDetailsModal } from '../../components/profile/OrderDetailsModal'

export function OrderHistoryPage() {
  const { customer, isAuthenticated, loading: authLoading } = useAuth()
  const { orders, fetchOrders, loading: ordersLoading } = useOrder()
  const navigate = useNavigate()
  
  const [filter, setFilter] = useState('all') // 'all', 'pending', 'completed'
  const [selectedOrderId, setSelectedOrderId] = useState(null)

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/')
    }
  }, [authLoading, isAuthenticated, navigate])

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrders()
    }
  }, [isAuthenticated, fetchOrders])

  if (authLoading || !customer) return <div>Loading...</div>

  const filteredOrders = filter === 'all' 
    ? orders 
    : orders.filter(o => o.status === filter)

  return (
    <div className="page" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <NavBar 
        brandName={COLLECTION.brandName} 
        dropName={COLLECTION.dropName}
        customer={customer}
      />

      <main style={{ flex: 1, maxWidth: '1000px', margin: '2rem auto', padding: '0 1rem', width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem' }}>
          <Link to="/profile" style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none', color: '#666', fontWeight: 500, marginRight: '1rem' }}>
            <span style={{ marginRight: '0.5rem' }}>←</span> Back to Profile
          </Link>
          <h1 style={{ fontSize: '2rem', margin: 0 }}>Order History</h1>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          {['all', 'pending', 'completed'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '4px',
                border: '1px solid #ddd',
                background: filter === f ? '#000' : '#fff',
                color: filter === f ? '#fff' : '#000',
                cursor: 'pointer',
                fontWeight: 600,
                textTransform: 'capitalize'
              }}
            >
              {f}
            </button>
          ))}
        </div>

        {ordersLoading ? (
          <p>Loading your orders...</p>
        ) : filteredOrders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #eaeaea' }}>
            <p style={{ color: '#666', marginBottom: '1rem' }}>No orders found for this filter.</p>
            {filter !== 'all' && (
              <button 
                onClick={() => setFilter('all')}
                style={{ padding: '0.5rem 1rem', background: '#000', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
              >
                Clear Filter
              </button>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {filteredOrders.map(order => (
              <div key={order.order_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem', backgroundColor: '#fff', border: '1px solid #eaeaea', borderRadius: '8px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.125rem' }}>Order #{order.order_id}</h3>
                    <span style={{ 
                      padding: '0.25rem 0.75rem', 
                      borderRadius: '999px', 
                      fontSize: '0.75rem', 
                      fontWeight: 600,
                      backgroundColor: order.status === 'pending' ? '#fff3cd' : order.status === 'completed' ? '#d4edda' : '#f8d7da',
                      color: order.status === 'pending' ? '#856404' : order.status === 'completed' ? '#155724' : '#721c24'
                    }}>
                      {order.status.toUpperCase()}
                    </span>
                  </div>
                  <p style={{ margin: 0, color: '#666' }}>
                    {new Date(order.created_at).toLocaleDateString()}
                  </p>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ margin: '0 0 0.25rem', fontSize: '0.875rem', color: '#666' }}>Total</p>
                    <p style={{ margin: 0, fontWeight: 700, fontSize: '1.125rem' }}>
                      ${order.total_amount.toFixed(2)}
                    </p>
                  </div>
                  <button 
                    onClick={() => setSelectedOrderId(order.order_id || order.id)}
                    style={{ padding: '0.5rem 1rem', background: '#fff', border: '1px solid #000', color: '#000', borderRadius: '4px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer brandName={COLLECTION.brandName} />

      {selectedOrderId && (
        <OrderDetailsModal 
          orderId={selectedOrderId} 
          onClose={() => setSelectedOrderId(null)} 
        />
      )}
    </div>
  )
}
