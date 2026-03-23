import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useOrder } from '../../contexts/OrderContext'
import { NavBar } from '../../components/NavBar'
import { Footer } from '../../components/Footer'
import { COLLECTION } from '../../data/collection'
import { useToast } from '../../hooks/useToast'
import { Toast } from '../../components/Toast'
import { EditProfileModal } from '../../components/profile/EditProfileModal'
import { ChangePasswordModal } from '../../components/profile/ChangePasswordModal'
import { UnlinkGoogleModal } from '../../components/profile/UnlinkGoogleModal'

export function ProfilePage() {
  const { customer, isAuthenticated, loading: authLoading, logout } = useAuth()
  const { orders, fetchOrders, loading: ordersLoading } = useOrder()
  const navigate = useNavigate()
  const { toast, setToast } = useToast()

  const [showEditModal, setShowEditModal] = useState(false)
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false)
  const [showUnlinkModal, setShowUnlinkModal] = useState(false)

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

  const handleLinkGoogleClick = () => {
    alert('Google OAuth requires configuring a Client ID. UI flow works, but API call is skipped.')
    // If configured: linkGoogleAccount(token)
  }

  const handleUnlinkClick = () => {
    setShowUnlinkModal(true)
  }

  if (authLoading || !customer) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>

  // We limit orders preview to the 3 most recent
  const recentOrders = orders.slice(0, 3)

  return (
    <div className="page">
      <NavBar 
        brandName={COLLECTION.brandName} 
        dropName={COLLECTION.dropName}
        customer={customer}
        onLogoutClick={handleLogout}
      />

      <main style={{ maxWidth: '800px', margin: '2rem auto', padding: '0 1rem', width: '100%' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '2rem' }}>My Account</h1>

        {/* Profile Info Section */}
        <section style={{ backgroundColor: '#fff', padding: '2rem', borderRadius: '8px', border: '1px solid #eaeaea', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Profile Details</h2>
            <div>
              <button 
                onClick={() => setShowEditModal(true)}
                style={{ padding: '0.5rem 1rem', marginRight: '0.5rem', cursor: 'pointer', background: '#f5f5f5', border: '1px solid #ddd', borderRadius: '4px' }}
              >
                Edit
              </button>
              <button 
                onClick={() => setShowChangePasswordModal(true)}
                style={{ padding: '0.5rem 1rem', cursor: 'pointer', background: '#f5f5f5', border: '1px solid #ddd', borderRadius: '4px' }}
              >
                Change Password
              </button>
            </div>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <p style={{ margin: '0 0 0.5rem', color: '#666', fontSize: '0.875rem' }}>Name</p>
              <p style={{ margin: 0, fontWeight: 500 }}>{customer.name}</p>
            </div>
            <div>
              <p style={{ margin: '0 0 0.5rem', color: '#666', fontSize: '0.875rem' }}>Email</p>
              <p style={{ margin: 0, fontWeight: 500 }}>{customer.email}</p>
            </div>
            <div>
              <p style={{ margin: '0 0 0.5rem', color: '#666', fontSize: '0.875rem' }}>Phone</p>
              <p style={{ margin: 0, fontWeight: 500 }}>{customer.phone || 'Not provided'}</p>
            </div>
            <div style={{ gridColumn: 'span 2' }}>
              <p style={{ margin: '0 0 0.5rem', color: '#666', fontSize: '0.875rem' }}>Address</p>
              <p style={{ margin: 0, fontWeight: 500 }}>{customer.address || 'Not provided'}</p>
            </div>
          </div>
        </section>

        {/* Linked Accounts Section */}
        <section style={{ backgroundColor: '#fff', padding: '2rem', borderRadius: '8px', border: '1px solid #eaeaea', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Linked Accounts</h2>
          </div>
          <div style={{ padding: '1rem', border: '1px solid #eaeaea', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: '40px', height: '40px', background: '#f5f5f5', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold' }}>G</div>
              <div>
                <p style={{ margin: 0, fontWeight: 600 }}>Google</p>
                {customer.google_email ? (
                  <span style={{ fontSize: '0.875rem', color: '#666' }}>Connected ({customer.google_email})</span>
                ) : (
                  <span style={{ fontSize: '0.875rem', color: '#666' }}>Not connected</span>
                )}
              </div>
            </div>
            <button 
              onClick={customer.google_id ? handleUnlinkClick : handleLinkGoogleClick}
              style={{ padding: '0.5rem 1rem', cursor: 'pointer', background: customer.google_id ? '#fff' : '#000', color: customer.google_id ? '#dc3545' : '#fff', border: `1px solid ${customer.google_id ? '#dc3545' : '#000'}`, borderRadius: '4px' }}
            >
              {customer.google_id ? 'Unlink Account' : 'Link Google Account'}
            </button>
          </div>
        </section>

        {/* Recent Orders Section */}
        <section style={{ backgroundColor: '#fff', padding: '2rem', borderRadius: '8px', border: '1px solid #eaeaea' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Recent Orders</h2>
            {orders.length > 0 && (
              <Link to="/profile/orders" style={{ textDecoration: 'none', color: '#0066cc', fontWeight: 500 }}>
                View All
              </Link>
            )}
          </div>

          {ordersLoading ? (
            <p>Loading orders...</p>
          ) : orders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 0', color: '#666' }}>
              <p>You haven't placed any orders yet.</p>
              <Link to="/" style={{ display: 'inline-block', marginTop: '1rem', padding: '0.5rem 1.5rem', background: '#000', color: '#fff', textDecoration: 'none', borderRadius: '4px' }}>
                Start Shopping
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {recentOrders.map(order => (
                <div key={order.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', border: '1px solid #eaeaea', borderRadius: '4px' }}>
                  <div>
                    <p style={{ margin: '0 0 0.5rem', fontWeight: 600 }}>Order #{order.order_id}</p>
                    <p style={{ margin: 0, fontSize: '0.875rem', color: '#666' }}>
                      {new Date(order.created_at).toLocaleDateString()} • {order.items_count || 1} items • ${order.total_amount.toFixed(2)}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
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
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer brandName={COLLECTION.brandName} />
      <Toast toast={toast} />

      {showEditModal && (
        <EditProfileModal onClose={() => setShowEditModal(false)} />
      )}

      {showChangePasswordModal && (
        <ChangePasswordModal onClose={() => setShowChangePasswordModal(false)} />
      )}

      {showUnlinkModal && (
        <UnlinkGoogleModal onClose={() => setShowUnlinkModal(false)} />
      )}
    </div>
  )
}
