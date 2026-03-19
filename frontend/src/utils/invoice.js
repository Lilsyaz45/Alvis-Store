import { formatDateTime, formatMoney } from './format'

export function buildInvoiceText({ collection, product, mode, form }) {
  if (!collection || !product) return ''

  const qty = Math.max(1, Number(form.quantity) || 1)
  const lineTotal = qty * product.price
  const title = mode === 'preorder' ? 'PRE-ORDER' : 'ORDER'

  return [
    `${title} INVOICE`,
    `Brand: ${collection.brandName}`,
    `Drop: ${collection.dropName}`,
    '',
    `Customer: ${form.fullName || '(not set)'}`,
    `Phone: ${form.phone || '(not set)'}`,
    `Email: ${form.email || '(not set)'}`,
    '',
    `Item: ${product.name} — ${product.color}`,
    `Size: ${form.size}`,
    `Qty: ${qty}`,
    `Unit: ${formatMoney({ amount: product.price, currency: collection.currency })}`,
    `Total: ${formatMoney({ amount: lineTotal, currency: collection.currency })}`,
    '',
    `Release: ${formatDateTime(product.releaseAtISO)}`,
    `Created: ${new Date().toLocaleString()}`,
  ].join('\n')
}

