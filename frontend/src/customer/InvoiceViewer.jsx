import { useState, useEffect } from 'react'
import axios from 'axios'

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function formatMoney(amount) {
  return `$${(amount / 100).toFixed(2)}`
}

export function InvoiceViewer({ invoiceId, onBack }) {
  const [invoice, setInvoice] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    fetchInvoice()
  }, [invoiceId])

  const fetchInvoice = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('authToken')
      
      const response = await axios.get(
        `http://localhost:4000/api/customers/invoices/${invoiceId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (response.data.ok) {
        setInvoice(response.data.invoice)
        setError('')
      }
    } catch (err) {
      console.error('Failed to fetch invoice:', err)
      setError('Failed to load invoice')
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async () => {
    try {
      setDownloading(true)
      const token = localStorage.getItem('authToken')
      
      const response = await axios.get(
        `http://localhost:4000/api/customers/invoices/${invoiceId}/download`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          responseType: 'blob',
        }
      )

      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `invoice-${invoice?.invoiceNumber || invoiceId}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.parentNode.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Failed to download invoice:', err)
      setError('Failed to download invoice')
    } finally {
      setDownloading(false)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        Loading invoice...
      </div>
    )
  }

  if (error || !invoice) {
    return (
      <div style={{ padding: '2rem' }}>
        <button
          className="btn btn--ghost"
          onClick={onBack}
          style={{ marginBottom: '1rem' }}
        >
          ← Back
        </button>
        <div style={{
          padding: '1rem',
          background: '#fee2e2',
          border: '1px solid #fecaca',
          color: '#991b1b',
          fontSize: '0.875rem',
          borderRadius: '4px',
        }}>
          {error || 'Invoice not found'}
        </div>
      </div>
    )
  }

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem',
        flexWrap: 'wrap',
        gap: '1rem',
      }}>
        <button
          className="btn btn--ghost"
          onClick={onBack}
        >
          ← Back
        </button>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <button
            className="btn btn--primary"
            onClick={handleDownload}
            disabled={downloading}
          >
            {downloading ? 'Downloading...' : 'Download PDF'}
          </button>
          <button
            className="btn btn--ghost"
            onClick={handlePrint}
          >
            Print
          </button>
        </div>
      </div>

      {/* Invoice Content */}
      <div style={{
        background: 'var(--white)',
        border: '1px solid var(--gray-200)',
        borderRadius: '4px',
        padding: '2rem',
        maxWidth: '800px',
        margin: '0 auto',
      }}>
        {/* Header */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '2rem',
          marginBottom: '2rem',
          paddingBottom: '2rem',
          borderBottom: '2px solid var(--gray-200)',
        }}>
          <div>
            <div style={{
              fontSize: '1.5rem',
              fontWeight: '900',
              textTransform: 'uppercase',
              marginBottom: '0.5rem',
            }}>
              Invoice
            </div>
            <div style={{
              fontSize: '0.875rem',
              color: 'var(--gray-500)',
            }}>
              Invoice #{invoice.invoiceNumber}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{
              fontSize: '0.75rem',
              fontWeight: '700',
              textTransform: 'uppercase',
              color: 'var(--gray-600)',
              marginBottom: '0.25rem',
            }}>
              Invoice Date
            </div>
            <div style={{ fontSize: '0.875rem' }}>
              {formatDate(invoice.generatedAt)}
            </div>
          </div>
        </div>

        {/* Customer Info */}
        <div style={{
          marginBottom: '2rem',
          paddingBottom: '2rem',
          borderBottom: '1px solid var(--gray-200)',
        }}>
          <div style={{
            fontSize: '0.75rem',
            fontWeight: '700',
            textTransform: 'uppercase',
            color: 'var(--gray-600)',
            marginBottom: '0.5rem',
            letterSpacing: '0.05em',
          }}>
            Bill To
          </div>
          <div style={{ fontSize: '0.875rem', lineHeight: '1.6' }}>
            <div style={{ fontWeight: '700' }}>
              {invoice.customerInfo?.name}
            </div>
            <div>{invoice.customerInfo?.email}</div>
            {invoice.customerInfo?.address && (
              <>
                <div>{invoice.customerInfo.address.street}</div>
                <div>
                  {invoice.customerInfo.address.city}, {invoice.customerInfo.address.state} {invoice.customerInfo.address.zip}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Items */}
        <div style={{
          marginBottom: '2rem',
        }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            marginBottom: '1rem',
          }}>
            <thead>
              <tr style={{
                borderBottom: '2px solid var(--gray-200)',
              }}>
                <th style={{
                  padding: '0.75rem 0',
                  textAlign: 'left',
                  fontSize: '0.75rem',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  color: 'var(--gray-600)',
                }}>
                  Description
                </th>
                <th style={{
                  padding: '0.75rem 0',
                  textAlign: 'center',
                  fontSize: '0.75rem',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  color: 'var(--gray-600)',
                }}>
                  Qty
                </th>
                <th style={{
                  padding: '0.75rem 0',
                  textAlign: 'right',
                  fontSize: '0.75rem',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  color: 'var(--gray-600)',
                }}>
                  Unit Price
                </th>
                <th style={{
                  padding: '0.75rem 0',
                  textAlign: 'right',
                  fontSize: '0.75rem',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  color: 'var(--gray-600)',
                }}>
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {invoice.items?.map((item, idx) => (
                <tr
                  key={idx}
                  style={{
                    borderBottom: '1px solid var(--gray-200)',
                  }}
                >
                  <td style={{
                    padding: '0.75rem 0',
                    fontSize: '0.875rem',
                  }}>
                    <div style={{ fontWeight: '700' }}>
                      {item.productName || 'Product'}
                    </div>
                    <div style={{
                      fontSize: '0.75rem',
                      color: 'var(--gray-500)',
                    }}>
                      Size: {item.size}
                    </div>
                  </td>
                  <td style={{
                    padding: '0.75rem 0',
                    textAlign: 'center',
                    fontSize: '0.875rem',
                  }}>
                    {item.quantity}
                  </td>
                  <td style={{
                    padding: '0.75rem 0',
                    textAlign: 'right',
                    fontSize: '0.875rem',
                  }}>
                    {formatMoney(item.price)}
                  </td>
                  <td style={{
                    padding: '0.75rem 0',
                    textAlign: 'right',
                    fontSize: '0.875rem',
                    fontWeight: '700',
                  }}>
                    {formatMoney(item.price * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
          marginBottom: '2rem',
        }}>
          <div style={{ width: '300px' }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr auto',
              gap: '1rem',
              marginBottom: '0.5rem',
              paddingBottom: '0.5rem',
              borderBottom: '1px solid var(--gray-200)',
            }}>
              <div style={{
                fontSize: '0.875rem',
                color: 'var(--gray-600)',
              }}>
                Subtotal
              </div>
              <div style={{
                fontSize: '0.875rem',
                fontWeight: '700',
              }}>
                {formatMoney(invoice.subtotal || 0)}
              </div>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr auto',
              gap: '1rem',
              marginBottom: '1rem',
              paddingBottom: '1rem',
              borderBottom: '2px solid var(--gray-200)',
            }}>
              <div style={{
                fontSize: '0.875rem',
                color: 'var(--gray-600)',
              }}>
                Tax
              </div>
              <div style={{
                fontSize: '0.875rem',
                fontWeight: '700',
              }}>
                {formatMoney(invoice.tax || 0)}
              </div>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr auto',
              gap: '1rem',
            }}>
              <div style={{
                fontSize: '1rem',
                fontWeight: '900',
                textTransform: 'uppercase',
              }}>
                Total
              </div>
              <div style={{
                fontSize: '1.25rem',
                fontWeight: '900',
              }}>
                {formatMoney(invoice.total || 0)}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          paddingTop: '2rem',
          borderTop: '1px solid var(--gray-200)',
          textAlign: 'center',
          fontSize: '0.75rem',
          color: 'var(--gray-500)',
        }}>
          <p>Thank you for your business!</p>
        </div>
      </div>
    </div>
  )
}
