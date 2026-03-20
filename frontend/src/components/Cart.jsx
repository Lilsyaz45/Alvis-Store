import { useCart } from '../contexts/CartContext'
import { useToast } from '../hooks/useToast'

export function Cart({ onClose, onCheckout }) {
  const { cart, removeFromCart, updateQuantity, getTotalPrice, clearCart } = useCart()
  const { setToast } = useToast()

  const handleRemove = (productId, size) => {
    removeFromCart(productId, size)
    setToast({ type: 'success', message: 'Item removed from cart' })
  }

  const handleQuantityChange = (productId, size, newQuantity) => {
    if (newQuantity < 1) {
      handleRemove(productId, size)
    } else {
      updateQuantity(productId, size, newQuantity)
    }
  }

  const totalPrice = getTotalPrice()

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

          <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🛒</div>
            <div style={{ fontSize: '1.125rem', color: 'var(--gray-600)', marginBottom: '2rem' }}>
              No items in your cart yet
            </div>
            <button
              className="btn btn--primary"
              onClick={onClose}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    )
  }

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
      <div className="modal" style={{ maxWidth: '600px', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
        <div className="modal__head">
          <div>
            <div className="modal__title">Shopping Cart</div>
            <div className="modal__sub">{cart.length} item(s)</div>
          </div>
          <button className="iconBtn" type="button" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '2rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {cart.map((item) => (
              <div
                key={`${item.id}-${item.size}`}
                style={{
                  display: 'flex',
                  gap: '1rem',
                  paddingBottom: '1.5rem',
                  borderBottom: '1px solid var(--gray-200)',
                }}
              >
                <img
                  src={item.imageSrc}
                  alt={item.name}
                  style={{
                    width: '100px',
                    height: '100px',
                    objectFit: 'cover',
                    borderRadius: '4px',
                  }}
                />

                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>
                    {item.name}
                  </div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)', marginBottom: '0.5rem' }}>
                    {item.color} • Size {item.size}
                  </div>
                  <div style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--gray-900)' }}>
                    ${item.price.toFixed(2)}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1rem' }}>
                    <button
                      onClick={() => handleQuantityChange(item.id, item.size, item.quantity - 1)}
                      style={{
                        width: '32px',
                        height: '32px',
                        border: '1px solid var(--gray-300)',
                        borderRadius: '4px',
                        background: 'white',
                        cursor: 'pointer',
                        fontSize: '1rem',
                      }}
                    >
                      −
                    </button>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => {
                        const val = Math.max(1, parseInt(e.target.value) || 1)
                        handleQuantityChange(item.id, item.size, val)
                      }}
                      style={{
                        width: '50px',
                        padding: '0.5rem',
                        border: '1px solid var(--gray-300)',
                        borderRadius: '4px',
                        textAlign: 'center',
                        fontSize: '0.875rem',
                      }}
                    />
                    <button
                      onClick={() => handleQuantityChange(item.id, item.size, item.quantity + 1)}
                      style={{
                        width: '32px',
                        height: '32px',
                        border: '1px solid var(--gray-300)',
                        borderRadius: '4px',
                        background: 'white',
                        cursor: 'pointer',
                        fontSize: '1rem',
                      }}
                    >
                      +
                    </button>
                    <div style={{ flex: 1, textAlign: 'right', fontWeight: '600' }}>
                      ${(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>

                  <button
                    onClick={() => handleRemove(item.id, item.size)}
                    style={{
                      marginTop: '0.75rem',
                      background: 'none',
                      border: 'none',
                      color: 'var(--error)',
                      fontSize: '0.875rem',
                      fontWeight: '600',
                      cursor: 'pointer',
                      textDecoration: 'underline',
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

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
              onClick={onCheckout}
            >
              Proceed to Checkout
            </button>
            <button
              className="btn btn--ghost"
              onClick={onClose}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
