export function Footer({ brandName }) {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__brand">{brandName}</div>
        <div className="footer__text">
          © {new Date().getFullYear()} {brandName}. Limited drops. Human-made.
        </div>
      </div>
    </footer>
  )
}
