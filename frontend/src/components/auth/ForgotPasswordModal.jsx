import { useState } from 'react'
import { apiUrl } from '../../config/api'

export function ForgotPasswordModal({ onClose, onSwitchToLogin }) {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!email.trim()) {
      setError('Email is required')
      return
    }

    setLoading(true)
    try {
      const response = await fetch(apiUrl('/api/customers/forgot-password'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })

      const data = await response.json()
      if (data.ok) {
        setSuccess('If an account matches, a reset link has been sent to your email.')
      } else {
        setError(data.error || 'Failed to request password reset.')
      }
    } catch (err) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-modal__overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="auth-modal">
        <button className="auth-modal__close" onClick={onClose} aria-label="Close modal">×</button>
        
        <h2 className="auth-modal__title">Reset Password</h2>
        <p style={{ textAlign: 'center', marginBottom: '1.5rem', color: '#666', fontSize: '0.875rem' }}>
          Enter your email address and we'll send you a link to reset your password.
        </p>

        {error && <div className="auth-modal__error">{error}</div>}
        {success && <div style={{ backgroundColor: '#d4edda', color: '#155724', padding: '0.75rem', borderRadius: '4px', marginBottom: '1rem', fontSize: '0.875rem', textAlign: 'center' }}>{success}</div>}

        {!success ? (
          <form onSubmit={handleSubmit} className="auth-modal__form">
            <div className="auth-modal__field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <button type="submit" className="button button--primary" disabled={loading} style={{ width: '100%', marginTop: '1rem' }}>
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        ) : (
          <button onClick={onClose} className="button button--primary" style={{ width: '100%', marginTop: '1rem' }}>
            Close
          </button>
        )}

        <div className="auth-modal__footer" style={{ marginTop: '1.5rem' }}>
          <button className="auth-modal__switch-btn" onClick={onSwitchToLogin} disabled={loading}>
            Back to Login
          </button>
        </div>
      </div>
    </div>
  )
}
