import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useCart } from '../contexts/CartContext'
import { useToast } from '../hooks/useToast'

export function CartCheckoutModal({ onClose, onConfirm }) {
  const { customer } = useAuth()
  const { cart, getTotalPrice } = useCart()
  const { setToast } = useToast()
  
  const [isEditing, setIsEditing] = useState(false)
  const [editForm, setEditForm] = useState({
    name: customer?.name || '',
    email: customer?.email || '',
    phone: customer?.phone || '',
    address: customer?.address || '',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const displayForm = isEditing ? editForm : {
    name: customer?.name || '',
    email: customer?.email || '',
    phone: customer?.phone || '',
    address: customer?.address || '',
  }

  const handleEditChange = (e) => {
    const { name, value } = e.target
    setEditForm(prev => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!editForm.name.trim()) {
      newErrors.name = 'Name is required'
    }

    if (!editForm.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editForm.email)) {
      newErrors.email = 'Invalid email format'
    }

    if (!editForm.phone.trim()) {
      newErrors.phone = 'Phone is required'
    } else if (!/^\d{7,}$/.test(editForm.phone.replace(/\D/g, ''))) {
      newErrors.phone = 'Invalid phone format'
    }

    if (!editForm.address.trim()) {
      newErrors.address = 'Address is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSaveChanges = () => {
    if (validateForm()) {
      setIsEditing(false)
      setToast({ type: 'success', message: 'Delivery information updated' })
    }
  }

  const handleConfirmOrder = async () => {
    if (!validateForm()) {
      setToast({ type: 'error', message: 'Please fill in all required fields' })
      return
    }

    setLoading(true)

    try {
      await onConfirm({
        customerName: editForm.name,
        customerEmail: editForm.email,
        customerPhone: editForm.phone,
        customerAddress: editForm.address,
        items: cart,
      })
    } catch (error) {
      console.error('Checkout error:', error)
    } finally {
      setLoading(false)
    }
  }

  const totalPrice = getTotalPrice()

  return (
    <div
      className="modalOverlay"
      role="dialog"
      aria-modal="true"
      aria-label="Checkout"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal" style={{ maxWidth: '600px', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
        <div className="modal__head">
          <div>
            <div className="modal__title">Checkout</div>
            <div className="modal__sub">Review your order</div>
          </div>
          <button className="iconBtn" type="button" onClick={onClose} aria-label="Close" disabled={loading}>
            ✕
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '2rem' }}>
          {/* Delivery Information Section */}
          <div style={{ marginBottom: '2rem' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1rem',
            }}>
              <div style={{ fontSize: '1rem', fontWeight: '600' }}>Delivery Information</div>
              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--primary)',
                    fontSize: '0.875rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                  }}
                >
                  Edit
                </button>
              )}
            </div>

            {isEditing ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <label className="field">
                  <span className="field__label">Name</span>
                  <input
                    type="text"
                    name="name"
                    value={editForm.name}
                    onChange={handleEditChange}
                    placeholder="Full name"
                  />
                  {errors.name && (
                    <span style={{ color: 'var(--error)', fontSize: '0.75rem' }}>
                      {errors.name}
                    </span>
                  )}
                </label>

                <label className="field">
                  <span className="field__label">Email</span>
                  <input
                    type="email"
                    name="email"
                    value={editForm.email}
                    onChange={handleEditChange}
                    placeholder="you@email.com"
                  />
                  {errors.email && (
                    <span style={{ color: 'var(--error)', fontSize: '0.75rem' }}>
                      {errors.email}
                    </span>
                  )}
                </label>

                <label className="field">
                  <span className="field__label">Phone</span>
                  <input
                    type="tel"
                    name="phone"
                    value={editForm.phone}
                    onChange={handleEditChange}
                    placeholder="+1 (555) 000-0000"
                  />
                  {errors.phone && (
                    <span style={{ color: 'var(--error)', fontSize: '0.75rem' }}>
                      {errors.phone}
                    </span>
                  )}
                </label>

                <label className="field">
                  <span className="field__label">Address</span>
                  <textarea
                    name="address"
                    value={editForm.address}
                    onChange={handleEditChange}
                    placeholder="123 Main St, City, Country"
                    rows="3"
                    style={{ resize: 'vertical' }}
                  />
                  {errors.address && (
                    <span style={{ color: 'var(--error)', fontSize: '0.75rem' }}>
                      {errors.address}
                    </span>
                  )}
                </label>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    className="btn btn--primary"
                    onClick={handleSaveChanges}
                    style={{ flex: 1 }}
                  >
                    Save Changes
                  </button>
                  <button
                    className="btn btn--ghost"
                    onClick={() => setIsEditing(false)}
                    style={{ flex: 1 }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div style={{
                padding: '1rem',
                background: 'var(--gray-50)',
                borderRadius: '4px',
                fontSize: '0.875rem',
              }}>
                <div style={{ marginBottom: '0.5rem' }}>
                  <strong>{displayForm.name}</strong>
                </div>
                <div style={{ color: 'var(--gray-600)', marginBottom: '0.5rem' }}>
                  {displayForm.email}
                </div>
                <div style={{ color: 'var(--gray-600)', marginBottom: '0.5rem' }}>
                  {displayForm.phone}
                </div>
                <div style={{ color: 'var(--gray-600)' }}>
                  {displayForm.address}
                </div>
              </div>
            )}
          </div>

          {/* Order Items Section */}
          <div style={{ marginBottom: '2rem' }}>
            <div style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem' }}>
              Order Items ({cart.length})
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {cart.map((item) => (
                <div
                  key={`${item.id}-${item.size}`}
                  style={{
                    display: 'flex',
                    gap: '1rem',
                    paddingBottom: '1rem',
                    borderBottom: '1px solid var(--gray-200)',
                  }}
                >
                  <img
                    src={item.imageSrc}
                    alt={item.name}
                    style={{
                      width: '80px',
                      height: '80px',
                      objectFit: 'cover',
                      borderRadius: '4px',
                    }}
                  />

                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)', marginBottom: '0.5rem' }}>
                      {item.color} • Size {item.size} • Qty: {item.quantity}
                    </div>
                    <div style={{ fontSize: '0.875rem', fontWeight: '600' }}>
                      ${(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer with Total and Actions */}
        <div style={{
          padding: '2rem',
          borderTop: '1px solid var(--gray-200)',
          background: 'var(--gray-50)',
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1.5rem',
            fontSize: '1.125rem',
            fontWeight: '600',
          }}>
            <span>Total:</span>
            <span>${totalPrice.toFixed(2)}</span>
          </div>

          <div className="form__cta">
            <button
              className="btn btn--primary"
              onClick={handleConfirmOrder}
              disabled={loading || isEditing}
            >
              {loading ? 'Processing...' : 'Confirm & Pay'}
            </button>
            <button
              className="btn btn--ghost"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
