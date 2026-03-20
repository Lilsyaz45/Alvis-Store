import { formatMoney } from '../utils/format'

export function CollectionGrid({ collection, onCheckout, onAddToCart }) {
  return (
    <section className="collection">
      <div className="collection__header">
        <h2 className="collection__title">The Collection</h2>
        <p className="collection__subtitle">Limited pieces. Crafted for the streets.</p>
      </div>
      <div className="collection__grid">
        {collection.products.map((product) => {
          const isReleased = Date.now() >= new Date(product.releaseAtISO).getTime()
          const inStock = product.stock > 0
          return (
            <div
              key={product.id}
              className="product-card"
              style={{ opacity: inStock ? 1 : 0.6 }}
            >
              <img 
                src={product.imageSrc} 
                alt={product.name} 
                className="product-card__image"
                onClick={() => inStock && onCheckout(product.id)}
                style={{ cursor: inStock ? 'pointer' : 'not-allowed' }}
              />
              <div className="product-card__info">
                <div className="product-card__name">{product.name}</div>
                <div className="product-card__color">{product.color}</div>
                <div className="product-card__footer">
                  <div className="product-card__price">
                    {formatMoney({ amount: product.price, currency: collection.currency })}
                  </div>
                  <div className="product-card__status">
                    {!inStock ? 'Sold Out' : isReleased ? 'Available' : 'Pre-order'}
                  </div>
                </div>
                {inStock && (
                  <div className="product-card__stock">
                    {product.stock} left
                  </div>
                )}
                {inStock && (
                  <div className="product-card__actions">
                    <button 
                      className="btn btn--ghost btn--small"
                      onClick={() => onAddToCart(product.id)}
                      title="Add to cart"
                    >
                      Add to Cart
                    </button>
                    <button 
                      className="btn btn--primary btn--small"
                      onClick={() => onCheckout(product.id)}
                      title="Buy now"
                    >
                      Buy Now
                    </button>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
