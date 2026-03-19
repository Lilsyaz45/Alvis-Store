export function NavBar({ brandName, dropName }) {
  return (
    <nav className="navbar">
      <div className="navbar__inner">
        <div>
          <div className="navbar__brand">{brandName}</div>
          <div className="navbar__drop">{dropName}</div>
        </div>
      </div>
    </nav>
  )
}
