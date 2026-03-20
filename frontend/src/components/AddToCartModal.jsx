import { useState } from 'react'
import { useCart } from '../contexts/CartContext'
import { useToast } from '../hooks/useToast'

export function AddToCartModal({ product, onClose }) {
  const [selectedSize, setSelectedSize] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(false)
  const { addToCart } = useCart()
  const { setToast } = useToast()

  const availableStock = selectedSize
    ? product.sizesWithStock?.find(s => s.size === selectedSize)?.stock ?? 0
    : 0

  const handleAddToCart = async () => {
    if (!selectedSize) {
      setToast({ type: 'error', message: 'Please select a size' })
      return
    }

    if (quantity < 1) {
      setToast({ type: 'error', message: 'Quantity must be at least 1' })
      return
    }

    setLoading(true)

    try {
      const result = addToCart(product, selectedSize, quantity)
      
      if (result.success) {
        setToast({ 
          type: 'success', 
          message: `Added ${quantity} item(s) to cart` 
        })
        onClose()
      } else {
        setToast({ 
          type: 'error', 
          message: result.error || 'Failed to add to cart' 
        })
      }
    } catch (error) {
      setToast({ 
        type: 'error', 
        message: 'An error occurred' 
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="modalOverlay"
      role="dialog"
      aria-modal="true"
      aria-label="Add to Cart"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal" style={{ maxWidth: '450px' }}>
        <div className="modal__head">
          <div>
            <div className="modal__title">Add to Cart</div>
            <div className="modal__sub">{product.name}</div>
          </div>
          <button className="iconBtn" type="button" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div style={{ padding: '2rem' }}>
          <div style={{ marginBottom: '2rem' }}>
            <img
              src={product.imageSrc}
              alt={product.name}
              style={{
                width: '100%',
                height: '200px',
                objectFit: 'cover',
                borderRadius: '8px',
                marginBottom: '1rem',
              }}
            />
            <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
              <div>{product.color}</div>
              <div style={{ fontWeight: '600', fontSize: '1.125rem', color: 'var(--gray-900)' }}>
                ${product.price.toFixed(2)}
              </div>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleAddToCart()
            }}
          >
            <label className="field">
              <span className="field__label">Size</span>
              <select
                value={selectedSize}
                onChange={(e) => setSelectedSize(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid var(--gray-300)',
                  borderRadius: '4px',
                  fontSize: '1rem',
                  fontFamily: 'inherit',
                }}
              >
                <option value="">Select a size</option>
                {product.sizes?.map(size => {
                  const stock = product.sizesWithStock?.find(s => s.size === size)?.stock ?? 0
                  return (
                    <option key={size} value={size} disabled={stock === 0}>
                      {size} {stock === 0 ? '(Out of Stock)' : `(${stock} available)`}
                    </option>
                  )
                })}
              </select>
            </label>

            {selectedSize && (
              <>
                <div style={{
                  padding: '1rem',
                  background: 'var(--gray-50)',
                  borderRadius: '4px',
                  marginBottom: '1.5rem',
                  fontSize: '0.875rem',
                }}>
                  <div style={{ color: 'var(--gray-600)' }}>Stock Available</div>
                  <div style={{ fontWeight: '600', fontSize: '1.25rem', color: 'var(--gray-900)' }}>
                    {availableStock} items
                  </div>
                </div>

                <label className="field">
                  <span className="field__label">Quantity</span>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      style={{
                        width: '40px',
                        height: '40px',
                        border: '1px solid var(--gray-300)',
                        borderRadius: '4px',
                        background: 'white',
                        cursor: 'pointer',
                        fontSize: '1.125rem',
                      }}
                    >
                      −
                    </button>
                    <input
                      type="number"
                      min="1"
                      max={availableStock}
                      value={quantity}
                      onChange={(e) => {
                        const val = Math.min(availableStock, Math.max(1, parseInt(e.target.value) || 1))
                        setQuantity(val)
                      }}
                      style={{
                        flex: 1,
                        padding: '0.75rem',
                        border: '1px solid var(--gray-300)',
                        borderRadius: '4px',
                        textAlign: 'center',
                        fontSize: '1rem',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.min(availableStock, quantity + 1))}
                      style={{
                        width: '40px',
                        height: '40px',
                        border: '1px solid var(--gray-300)',
                        borderRadius: '4px',
                        background: 'white',
                        cursor: 'pointer',
                        fontSize: '1.125rem',
                      }}
                    >
                      +
                    </button>
                  </div>
                </label>
              </>
            )}

            <div className="form__cta">
              <button
                className="btn btn--primary"
                type="submit"
                disabled={loading || !selectedSize}
              >
                {loading ? 'Adding...' : 'Add to Cart'}
              </button>
              <button
                className="btn btn--ghost"
                type="button"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
