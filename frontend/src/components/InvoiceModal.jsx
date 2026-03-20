export function InvoiceModal({ orderId, invoiceText, onClose }) {
  const handlePrint = () => {
    const printWindow = window.open('', '', 'width=800,height=600')
    printWindow.document.write(`
      <html>
        <head>
          <title>Invoice #${orderId}</title>
          <style>
            body {
              font-family: 'Courier New', monospace;
              padding: 40px;
              background: white;
              color: #000;
            }
            .invoice {
              max-width: 600px;
              margin: 0 auto;
              white-space: pre-wrap;
              word-wrap: break-word;
              line-height: 1.6;
              border: 1px solid #ddd;
              padding: 30px;
            }
            .invoice-header {
              text-align: center;
              font-weight: bold;
              font-size: 18px;
              margin-bottom: 20px;
              border-bottom: 2px solid #000;
              padding-bottom: 15px;
            }
            @media print {
              body { margin: 0; padding: 20px; }
            }
          </style>
        </head>
        <body>
          <div class="invoice-header">INVOICE #${orderId}</div>
          <div class="invoice">${invoiceText}</div>
        </body>
      </html>
    `)
    printWindow.document.close()
    setTimeout(() => printWindow.print(), 250)
  }

  const handleDownload = () => {
    const element = document.createElement('a')
    const file = new Blob([invoiceText], { type: 'text/plain' })
    element.href = URL.createObjectURL(file)
    element.download = `invoice-${orderId}.txt`
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(invoiceText)
    alert('Invoice copied to clipboard')
  }

  return (
    <div className="modalOverlay">
      <div className="modal modal--invoice">
        <div className="modal__head">
          <div>
            <div className="modal__title">Invoice #{orderId}</div>
            <div className="modal__sub">Keep this as proof of payment</div>
          </div>
          <button className="iconBtn" type="button" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="invoice-container">
          <pre className="invoice-text">{invoiceText}</pre>
        </div>

        <div className="invoice-actions">
          <button className="btn btn--primary" onClick={handlePrint}>
            Print Invoice
          </button>
          <button className="btn btn--secondary" onClick={handleDownload}>
            Download
          </button>
          <button className="btn btn--ghost" onClick={handleCopy}>
            Copy Text
          </button>
          <button className="btn btn--ghost" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
