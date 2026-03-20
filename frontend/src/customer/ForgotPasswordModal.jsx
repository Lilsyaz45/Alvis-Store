import { useState } from 'react'
import axios from 'axios'

function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function ForgotPasswordModal({ onClose, onSuccess }) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (e) => {
    setEmail(e.target.value)
    setError('')
  }

  const validate = () => {
    if (!email.trim()) {
      setError('Email is required')
      return false
    }
    if (!validateEmail(email)) {
      setError('Invalid email format')
      return false
    }
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validate()) return

    setLoading(true)
    setError('')

    try {
      const response = await axios.post('http://localhost:4000/api/auth/forgot-password', {
        email,
      })

      if (response.data.ok) {
        setSubmitted(true)
        onSuccess?.()
      }
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to send reset link. Please try again.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div
        className="modalOverlay"
        role="dialog"
        aria-modal="true"
        aria-label="Password Reset"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) onClose()
        }}
      >
        <div className="modal" style={{ maxWidth: '500px' }}>
          <div className="modal__head">
            <div>
              <div className="modal__title">Check Your Email</div>
              <div className="modal__sub">Password reset link sent</div>
            </div>
            <button className="iconBtn" type="button" onClick={onClose} aria-label="Close">
              ✕
            </button>
          </div>

          <div style={{ padding: '2rem' }}>
            <div style={{
              padding: '1.5rem',
              background: '#dbeafe',
              border: '1px solid #93c5fd',
              color: '#1e40af',
              borderRadius: '4px',
              marginBottom: '1.5rem',
              fontSize: '0.875rem',
              lineHeight: '1.6',
            }}>
              <p style={{ marginBottom: '0.5rem' }}>
                We've sent a password reset link to <b>{email}</b>
              </p>
              <p>
                The link will expire in 1 hour. If you don't see the email, check your spam folder.
              </p>
            </div>

            <button
              className="btn btn--primary"
              type="button"
              onClick={onClose}
              style={{ width: '100%' }}
            >
              Done
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className="modalOverlay"
      role="dialog"
      aria-modal="true"
      aria-label="Forgot Password"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal" style={{ maxWidth: '500px' }}>
        <div className="modal__head">
          <div>
            <div className="modal__title">Reset Password</div>
            <div className="modal__sub">Enter your email to receive a reset link</div>
          </div>
          <button className="iconBtn" type="button" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div style={{ padding: '2rem' }}>
          {error && (
            <div style={{
              padding: '1rem',
              marginBottom: '1.5rem',
              background: '#fee2e2',
              border: '1px solid #fecaca',
              color: '#991b1b',
              fontSize: '0.875rem',
              borderRadius: '4px',
            }}>
              {error}
            </div>
          )}

          <form className="form" onSubmit={handleSubmit}>
            <label className="field">
              <span className="field__label">Email</span>
              <input
                type="email"
                value={email}
                onChange={handleChange}
                placeholder="you@email.com"
                autoComplete="email"
              />
            </label>

            <div className="form__cta">
              <button
                className="btn btn--primary"
                type="submit"
                disabled={loading}
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
              <button
                className="btn btn--ghost"
                type="button"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </button>
            </div>
          </form>

          <div className="helper" style={{ marginTop: '1.5rem' }}>
            Remember your password? <b>Sign in</b>
          </div>
        </div>
      </div>
    </div>
  )
}
