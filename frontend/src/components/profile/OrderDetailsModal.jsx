import { useState, useEffect } from 'react'
import { useOrder } from '../../contexts/OrderContext'

export function OrderDetailsModal({ orderId, onClose }) {
  const { getOrderById } = useOrder()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadOrder() {
      if (!orderId) return
      setLoading(true)
      const data = await getOrderById(orderId)
      setOrder(data)
      setLoading(false)
    }
    loadOrder()
  }, [orderId, getOrderById])

  const handleDownloadInvoice = () => {
    window.print()
  }

  if (loading) {
    return (
      <div className="modal-overlay">
        <div className="modal" style={{ maxWidth: '600px', display: 'flex', justifyContent: 'center', padding: '3rem' }}>
          <p>Loading order details...</p>
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal" style={{ maxWidth: '600px' }}>
          <button className="modal__close" onClick={onClose} aria-label="Close modal">×</button>
          <p>Order not found.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal" style={{ maxWidth: '600px' }}>
        <button className="modal__close" onClick={onClose} aria-label="Close modal">×</button>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid #eaeaea' }}>
          <h2 style={{ margin: 0 }}>Order #{order.order_id || order.id}</h2>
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

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
          <div>
            <h3 style={{ fontSize: '0.875rem', color: '#666', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Delivery Information</h3>
            <p style={{ margin: '0 0 0.25rem', fontWeight: 500 }}>{order.customer_name}</p>
            <p style={{ margin: '0 0 0.25rem' }}>{order.customer_phone}</p>
            <p style={{ margin: 0 }}>{order.customer_email}</p>
            <p style={{ margin: '0.5rem 0 0', color: '#666' }}>{order.customer_address}</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <h3 style={{ fontSize: '0.875rem', color: '#666', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Order Summary</h3>
            <p style={{ margin: '0 0 0.25rem' }}>Date: {new Date(order.created_at).toLocaleDateString()}</p>
            <p style={{ margin: '0 0 0.25rem' }}>Items: {order.items ? order.items.length : 0}</p>
            <p style={{ margin: 0, fontWeight: 700, fontSize: '1.25rem', marginTop: '0.5rem' }}>Total: ${order.total_amount.toFixed(2)}</p>
          </div>
        </div>

        <div>
          <h3 style={{ fontSize: '1rem', marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid #eaeaea' }}>Items</h3>
          {order.items && order.items.length > 0 ? (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {order.items.map((item, idx) => (
                <li key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ margin: '0 0 0.25rem', fontWeight: 600 }}>{item.product_name || `Product #${item.product_id}`}</p>
                    <p style={{ margin: 0, fontSize: '0.875rem', color: '#666' }}>Size: {item.size} • Qty: {item.quantity}</p>
                  </div>
                  <div style={{ fontWeight: 500 }}>
                    ${(item.price * item.quantity).toFixed(2)}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ color: '#666' }}>No items found for this order.</p>
          )}
        </div>

        <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
          <button 
            onClick={onClose}
            style={{ padding: '0.75rem 1.5rem', background: '#fff', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}
          >
            Close
          </button>
          <button 
            onClick={handleDownloadInvoice}
            style={{ padding: '0.75rem 1.5rem', background: '#000', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}
          >
             Download Invoice
          </button>
        </div>
      </div>
    </div>
  )
}
