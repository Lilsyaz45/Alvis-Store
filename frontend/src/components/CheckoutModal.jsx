import { memo } from 'react'
import { formatDateTime, formatMoney } from '../utils/format'

const InvoicePreview = memo(({ collection, mode, invoiceText }) => (
  <aside className="modal__right" aria-label="Invoice preview">
    <div className="invoice">
      <div className="invoice__head">
        <div className="invoice__title">Invoice preview</div>
        <div className="invoice__chip">{mode === 'preorder' ? 'Pre-order' : 'Order'}</div>
      </div>
      <pre className="invoice__body">{invoiceText}</pre>
      <div className="invoice__foot">{collection.telegramStatusNote}</div>
    </div>
  </aside>
))

InvoicePreview.displayName = 'InvoicePreview'

function CheckoutModalContent({
  collection,
  product,
  mode,
  setMode,
  isReleased,
  form,
  setForm,
  canSubmit,
  closeBtnRef,
  invoiceText,
  onClose,
  onSubmit,
  onCopyInvoice,
}) {
  if (!product) return null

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
      <div className="modal">
        <div className="modal__head">
          <div>
            <div className="modal__title">{product.name}</div>
            <div className="modal__sub">
              {product.color} • {formatMoney({ amount: product.price, currency: collection.currency })}
            </div>
          </div>
          <button ref={closeBtnRef} className="iconBtn" type="button" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="modal__content">
          <div className="modal__left">
            <div className="tabs" role="tablist" aria-label="Mode">
              <button
                className={`tab ${mode === 'preorder' ? 'tab--active' : ''}`}
                role="tab"
                aria-selected={mode === 'preorder'}
                type="button"
                onClick={() => setMode('preorder')}
                disabled={isReleased}
                title={isReleased ? 'Pre-order closed after release' : 'Pre-order before release'}
              >
                Pre-order
              </button>
              <button
                className={`tab ${mode === 'order' ? 'tab--active' : ''}`}
                role="tab"
                aria-selected={mode === 'order'}
                type="button"
                onClick={() => setMode('order')}
                disabled={!isReleased}
                title={!isReleased ? 'Order opens on release' : 'Order after release'}
              >
                Order
              </button>
            </div>

            <form className="form" onSubmit={onSubmit}>
              <div className="fieldRow">
                <label className="field">
                  <span className="field__label">Full name</span>
                  <input
                    value={form.fullName}
                    onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                    placeholder="Your full name"
                    autoComplete="name"
                    required
                  />
                </label>
                <label className="field">
                  <span className="field__label">Phone number</span>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="e.g. 012345678"
                    autoComplete="tel"
                    inputMode="tel"
                    required
                  />
                </label>
              </div>

              <label className="field">
                <span className="field__label">Email</span>
                <input
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="you@email.com"
                  autoComplete="email"
                  inputMode="email"
                  required
                />
              </label>

              <div className="fieldRow">
                <label className="field">
                  <span className="field__label">Size</span>
                  <select value={form.size} onChange={(e) => setForm((p) => ({ ...p, size: e.target.value }))}>
                    {product.sizes.map((s) => {
                      const sizeStock = product.sizesWithStock?.find(sw => sw.size === s)?.stock || 0
                      return (
                        <option key={s} value={s} disabled={sizeStock === 0}>
                          {s} {sizeStock > 0 ? `(${sizeStock} left)` : '(Sold Out)'}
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
                    value={form.quantity}
                    onChange={(e) => setForm((p) => ({ ...p, quantity: Number(e.target.value) }))}
                    required
                  />
                </label>
              </div>

              <div className="form__cta">
                <button className="btn btn--primary" type="submit" disabled={!canSubmit}>
                  {mode === 'preorder' ? 'Confirm pre-order' : 'Confirm order'}
                </button>
                <button className="btn btn--ghost" type="button" onClick={onCopyInvoice}>
                  Copy invoice
                </button>
              </div>

              <div className="helper">
                {mode === 'preorder' ? (
                  <>
                    Pre-order is open until release: <b>{formatDateTime(product.releaseAtISO)}</b>
                  </>
                ) : (
                  <>Order is open now. Payment integration (ABA PayWay / Bakong) comes next.</>
                )}
              </div>
            </form>
          </div>

          <InvoicePreview collection={collection} mode={mode} invoiceText={invoiceText} />
        </div>
      </div>
    </div>
  )
}

export const CheckoutModal = memo(CheckoutModalContent)

