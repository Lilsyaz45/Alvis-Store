import heroImage from '../assets/hero.png'

export function HeroProductWindow({ collection, featuredProduct, onCheckout }) {
  return (
    <section className="hero">
      <img src={heroImage} alt="Collection hero" className="hero__image" />
      <div className="hero__overlay">
        <div className="hero__content">
          <div className="hero__badge">New Drop</div>
          <h1 className="hero__title">{collection.dropName}</h1>
          <p className="hero__subtitle">{collection.tagline}</p>
          <div className="hero__cta">
            <button className="btn btn--primary" onClick={() => onCheckout(featuredProduct.id)}>
              Shop Now
            </button>
            <button className="btn btn--secondary" onClick={() => {
              document.querySelector('.collection')?.scrollIntoView({ behavior: 'smooth' })
            }}>
              View Collection
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
