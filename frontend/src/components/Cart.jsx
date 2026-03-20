import { useState } from 'react'
import { formatMoney } from '../utils/format'

export function Cart({ cart, removeFromCart, updateQuantity, getTotalPrice, onCheckout, onClose }) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleCheckout = async () => {
    setError(null)

    if (cart.length === 0) {
      setError('Your cart is empty')
      return
    }

    setIsLoading(true)

    try {
      // Validate cart on backend
      const response = await fetch('http://localhost:4000/api/cart/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map(item => ({
            productId: item.dbId,
            size: item.size,
            quantity: item.quantity
          }))
        })
      })

      const data = await response.json()

      if (!data.ok) {
        setError('Validation failed')
        setIsLoading(false)
        return
      }

      if (!data.valid) {
        // Show validation errors
        const errorMessages = data.errors
          .map(e => `${e.message}`)
          .join('\n')
        setError(`Stock validation failed:\n${errorMessages}`)
        setIsLoading(false)
        return
      }

      // Validation passed, proceed to checkout
      setIsLoading(false)
      onCheckout()
    } catch (err) {
      console.error('Checkout error:', err)
      setError('Failed to validate cart. Please try again.')
      setIsLoading(false)
    }
  }

  if (cart.length === 0) {
    return (
      <div
        className="modalOverlay"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Cart"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) onClose()
        }}
      >
        <div className="modal" style={{ maxWidth: '600px' }}>
          <div className="modal__head">
            <div>
              <div className="modal__title">Shopping Cart</div>
              <div className="modal__sub">Your cart is empty</div>
            </div>
            <button className="iconBtn" type="button" onClick={onClose} aria-label="Close">
              ✕
            </button>
          </div>

          <div style={{ padding: '2rem', textAlign: 'center' }}>
            <p style={{ color: 'var(--gray-500)', marginBottom: '1.5rem' }}>
              Add items to your cart to get started
            </p>
            <button className="btn btn--primary" onClick={onClose}>
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    )
  }

  const totalPrice = getTotalPrice()

  return (
    <div
      className="modalOverlay"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal" style={{ maxWidth: '700px' }}>
        <div className="modal__head">
          <div>
            <div className="modal__title">Shopping Cart</div>
            <div className="modal__sub">{cart.length} item(s)</div>
          </div>
          <button className="iconBtn" type="button" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div style={{ padding: '2rem' }}>
          {/* Cart Items */}
          <div style={{ marginBottom: '2rem' }}>
            {cart.map((item, idx) => (
              <div
                key={`${item.id}-${item.size}`}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '80px 1fr auto',
                  gap: '1.5rem',
                  padding: '1.5rem',
                  background: 'var(--gray-50)',
                  border: '1px solid var(--gray-200)',
                  marginBottom: idx < cart.length - 1 ? '1rem' : '0',
                  borderRadius: '4px',
                  alignItems: 'center',
                }}
              >
                {/* Product Image */}
                <div
                  style={{
                    width: '80px',
                    height: '80px',
                    background: 'var(--gray-200)',
                    borderRadius: '4px',
                    overflow: 'hidden',
                  }}
                >
                  {item.imageSrc && (
                    <img
                      src={item.imageSrc}
                      alt={item.name}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  )}
                </div>

                {/* Product Info */}
                <div>
                  <div style={{
                    fontSize: '0.875rem',
                    fontWeight: '700',
                    marginBottom: '0.25rem',
                    textTransform: 'uppercase',
                  }}>
                    {item.name}
                  </div>
                  <div style={{
                    fontSize: '0.75rem',
                    color: 'var(--gray-500)',
                    marginBottom: '0.5rem',
                  }}>
                    {item.color} • Size: {item.size}
                  </div>
                  <div style={{
                    fontSize: '0.875rem',
                    fontWeight: '700',
                    color: 'var(--black)',
                  }}>
                    {formatMoney({ amount: item.price, currency: 'USD' })}
                  </div>
                </div>

                {/* Quantity & Remove */}
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                  alignItems: 'flex-end',
                }}>
                  <div style={{
                    display: 'flex',
                    gap: '0.5rem',
                    alignItems: 'center',
                    border: '1px solid var(--gray-300)',
                    borderRadius: '4px',
                    overflow: 'hidden',
                  }}>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.size, item.quantity - 1)}
                      style={{
                        background: 'var(--white)',
                        border: 'none',
                        padding: '0.25rem 0.5rem',
                        cursor: 'pointer',
                        fontSize: '1rem',
                        fontWeight: '700',
                      }}
                    >
                      −
                    </button>
                    <span style={{
                      padding: '0.25rem 0.75rem',
                      fontSize: '0.875rem',
                      fontWeight: '700',
                      minWidth: '30px',
                      textAlign: 'center',
                    }}>
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.size, item.quantity + 1)}
                      style={{
                        background: 'var(--white)',
                        border: 'none',
                        padding: '0.25rem 0.5rem',
                        cursor: 'pointer',
                        fontSize: '1rem',
                        fontWeight: '700',
                      }}
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id, item.size)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--error)',
                      fontSize: '0.75rem',
                      fontWeight: '700',
                      cursor: 'pointer',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Error Message */}
          {error && (
            <div style={{
              padding: '1rem',
              background: 'var(--error)',
              color: 'var(--white)',
              fontSize: '0.875rem',
              borderRadius: '4px',
              marginBottom: '1.5rem',
              whiteSpace: 'pre-wrap',
            }}>
              {error}
            </div>
          )}

          {/* Totals */}
          <div style={{
            padding: '1.5rem',
            background: 'var(--gray-100)',
            border: '1px solid var(--gray-200)',
            borderRadius: '4px',
            marginBottom: '1.5rem',
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '0.5rem',
            }}>
              <span style={{
                fontSize: '0.875rem',
                fontWeight: '700',
                textTransform: 'uppercase',
                color: 'var(--gray-600)',
              }}>
                Subtotal
              </span>
              <span style={{
                fontSize: '1rem',
                fontWeight: '700',
              }}>
                {formatMoney({ amount: totalPrice, currency: 'USD' })}
              </span>
            </div>
            <div style={{
              fontSize: '0.75rem',
              color: 'var(--gray-500)',
            }}>
              Shipping and taxes calculated at checkout
            </div>
          </div>

          {/* Actions */}
          <div style={{
            display: 'flex',
            gap: '1rem',
            flexDirection: 'column',
          }}>
            <button
              className="btn btn--primary"
              onClick={handleCheckout}
              disabled={isLoading}
              style={{ width: '100%' }}
            >
              {isLoading ? 'Validating...' : 'Proceed to Checkout'}
            </button>
            <button
              className="btn btn--ghost"
              onClick={onClose}
              style={{ width: '100%' }}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
