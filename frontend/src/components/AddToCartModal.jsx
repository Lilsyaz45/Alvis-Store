import { useState } from 'react'
import { formatMoney } from '../utils/format'

export function AddToCartModal({ product, onAddToCart, onClose }) {
  const [size, setSize] = useState(product?.sizes?.[0] || '')
  const [quantity, setQuantity] = useState(1)
  const [error, setError] = useState(null)

  if (!product) return null

  const sizeStock = product.sizesWithStock?.find(sw => sw.size === size)?.stock ?? product.stock ?? 0
  const maxQuantity = Math.min(10, sizeStock)

  const handleSubmit = (e) => {
    e.preventDefault()
    setError(null)

    if (!size) {
      setError('Please select a size')
      return
    }

    if (quantity <= 0) {
      setError('Quantity must be at least 1')
      return
    }

    if (quantity > sizeStock) {
      setError(`Only ${sizeStock} available for size ${size}`)
      return
    }

    onAddToCart(size, quantity)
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
      <div className="modal" style={{ maxWidth: '400px' }}>
        <div className="modal__head">
          <div>
            <div className="modal__title">Add to Cart</div>
            <div className="modal__sub">{product.name}</div>
          </div>
          <button className="iconBtn" type="button" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <form className="form" onSubmit={handleSubmit} style={{ padding: '2rem' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <img 
              src={product.imageSrc} 
              alt={product.name}
              style={{
                width: '100%',
                aspectRatio: '1',
                objectFit: 'cover',
                marginBottom: '1rem',
                borderRadius: '4px',
              }}
            />
            <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginBottom: '0.5rem' }}>
              {product.color}
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: '700' }}>
              {formatMoney({ amount: product.price, currency: 'USD' })}
            </div>
          </div>

          <label className="field">
            <span className="field__label">Size</span>
            <select 
              value={size} 
              onChange={(e) => {
                setSize(e.target.value)
                setError(null)
              }}
              required
            >
              {product.sizes.map((s) => {
                const stock = product.sizesWithStock?.find(sw => sw.size === s)?.stock ?? product.stock ?? 0
                return (
                  <option key={s} value={s} disabled={stock === 0}>
                    {s} {stock > 0 ? `(${stock} left)` : '(Sold Out)'}
                  </option>
                )
              })}
            </select>
          </label>

          <label className="field">
            <span className="field__label">Quantity</span>
            <input
              type="number"
              min={1}
              max={maxQuantity}
              value={quantity}
              onChange={(e) => {
                const val = Number(e.target.value)
                setQuantity(val)
                setError(null)
              }}
              disabled={sizeStock === 0}
              required
            />
            {sizeStock > 0 && (
              <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginTop: '0.25rem' }}>
                Max: {maxQuantity} available
              </div>
            )}
          </label>

          {error && (
            <div style={{
              padding: '0.75rem',
              background: 'var(--error)',
              color: 'var(--white)',
              fontSize: '0.875rem',
              borderRadius: '4px',
              marginBottom: '1rem'
            }}>
              {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
            <button 
              className="btn btn--primary" 
              type="submit" 
              style={{ flex: 1 }}
              disabled={sizeStock === 0}
            >
              Add to Cart
            </button>
            <button className="btn btn--ghost" type="button" onClick={onClose} style={{ flex: 1 }}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
