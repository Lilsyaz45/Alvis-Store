import { Link } from 'react-router-dom'

export function NavBar({ brandName, dropName, cartCount = 0, onCartClick, customer, onLoginClick, onLogoutClick }) {
  return (
    <nav className="navbar">
      <div className="navbar__inner">
        <div>
          <div className="navbar__brand">{brandName}</div>
          <div className="navbar__drop">{dropName}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {customer ? (
            <>
              <Link to="/profile" style={{ fontSize: '0.875rem', color: 'var(--gray-700)', textDecoration: 'none', fontWeight: 600 }}>
                Hi, {customer.name}
              </Link>
              <button
                onClick={onLogoutClick}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '0.875rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  color: 'var(--gray-700)',
                  textDecoration: 'underline',
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <button
              onClick={onLoginClick}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '0.875rem',
                fontWeight: '600',
                cursor: 'pointer',
                color: 'var(--gray-700)',
                textDecoration: 'underline',
              }}
            >
              Login / Sign Up
            </button>
          )}
          {onCartClick && (
            <button 
              className="navbar__cart-btn"
              onClick={onCartClick}
              aria-label={`Shopping cart with ${cartCount} items`}
            >
              <svg className="navbar__cart-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 2L8 6H4L7 18H17L20 6H16L15 2M9 2H15M9 2C9 2 8 1 6 1M15 2C15 2 16 1 18 1M10 11V17M14 11V17"/>
              </svg>
              {cartCount > 0 && (
                <span className="navbar__cart-badge">{cartCount}</span>
              )}
            </button>
          )}
        </div>
      </div>
    </nav>
  )
}
