import { useEffect, useState } from 'react'
import { apiUrl } from '../config/api'

export function PaymentModal({ 
  orderId,
  amount, 
  currency,
  qrCode,
  onConfirmPayment,
  onCancel 
}) {
  const [checking, setChecking] = useState(false)
  const [paymentComplete, setPaymentComplete] = useState(false)

  useEffect(() => {
    // Check if payment was completed via callback
    const checkPaymentStatus = async () => {
      try {
        setChecking(true)
        const response = await fetch(apiUrl(`/api/payment/status/${orderId}`))
        const data = await response.json()
        
        if (data.paid) {
          setPaymentComplete(true)
          setTimeout(() => {
            onCancel() // Close modal
          }, 2000)
        }
      } catch (error) {
        console.error('Error checking payment:', error)
      } finally {
        setChecking(false)
      }
    }

    // Poll every 3 seconds
    const interval = setInterval(checkPaymentStatus, 3000)
    return () => clearInterval(interval)
  }, [orderId, onCancel])

  return (
    <div className="modalOverlay">
      <div className="modal modal--payment">
        <div className="modal__head">
          <div>
            <div className="modal__title">Scan to Pay</div>
            <div className="modal__sub">Use any Cambodian banking app</div>
          </div>
          <button className="iconBtn" type="button" onClick={onCancel}>
            ✕
          </button>
        </div>

        <div className="payment">
          <div className="payment__amount">
            {currency === 'USD' ? '$' : '៛'}{amount.toFixed(2)}
          </div>
          <div className="payment__order">Order #{orderId}</div>

          <div className="payment__qr">
            {qrCode ? (
              <img src={qrCode} alt="Payment QR Code" className="payment__qr-image" />
            ) : (
              <div className="payment__loading">Generating QR code...</div>
            )}
          </div>

          <div className="payment__instructions">
            <p><strong>How to pay:</strong></p>
            <p>1. Open ABA Mobile, Bakong, or any banking app</p>
            <p>2. Tap "Scan QR" or "Pay"</p>
            <p>3. Scan the QR code above</p>
            <p>4. Confirm payment of <strong>{currency === 'USD' ? '$' : '៛'}{amount.toFixed(2)}</strong></p>
            <p>5. Invoice will be sent to Telegram automatically</p>
          </div>

          {paymentComplete && (
            <div className="payment__success">
              ✅ Payment confirmed! Invoice sent to Telegram.
            </div>
          )}

          {checking && !paymentComplete && (
            <div className="payment__checking">
              Checking payment status...
            </div>
          )}

          <div className="payment__actions">
            <button className="btn btn--primary" onClick={onConfirmPayment}>
              I've Paid (Test Mode)
            </button>
            <button className="btn btn--ghost" onClick={onCancel}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
