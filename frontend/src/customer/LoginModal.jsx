import { useState } from 'react'
import axios from 'axios'

function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function LoginModal({ onClose, onSuccess, onForgotPassword }) {
  const [form, setForm] = useState({
    email: '',
    password: '',
    rememberMe: false,
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState('')

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
    setApiError('')
  }

  const validate = () => {
    const newErrors = {}

    if (!form.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!validateEmail(form.email)) {
      newErrors.email = 'Invalid email format'
    }

    if (!form.password) {
      newErrors.password = 'Password is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validate()) return

    setLoading(true)
    setApiError('')

    try {
      const response = await axios.post('http://localhost:4000/api/auth/login', {
        email: form.email,
        password: form.password,
      })

      if (response.data.ok) {
        const token = response.data.token
        localStorage.setItem('authToken', token)
        
        if (form.rememberMe) {
          localStorage.setItem('rememberEmail', form.email)
        } else {
          localStorage.removeItem('rememberEmail')
        }

        onSuccess?.()
        onClose()
      }
    } catch (error) {
      const message = error.response?.data?.error || 'Login failed. Please try again.'
      setApiError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="modalOverlay"
      role="dialog"
      aria-modal="true"
      aria-label="Login"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal" style={{ maxWidth: '500px' }}>
        <div className="modal__head">
          <div>
            <div className="modal__title">Sign In</div>
            <div className="modal__sub">Access your account and orders</div>
          </div>
          <button className="iconBtn" type="button" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div style={{ padding: '2rem' }}>
          {apiError && (
            <div style={{
              padding: '1rem',
              marginBottom: '1.5rem',
              background: '#fee2e2',
              border: '1px solid #fecaca',
              color: '#991b1b',
              fontSize: '0.875rem',
              borderRadius: '4px',
            }}>
              {apiError}
            </div>
          )}

          <form className="form" onSubmit={handleSubmit}>
            <label className="field">
              <span className="field__label">Email</span>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@email.com"
                autoComplete="email"
              />
              {errors.email && (
                <span style={{ color: 'var(--error)', fontSize: '0.75rem' }}>
                  {errors.email}
                </span>
              )}
            </label>

            <label className="field">
              <span className="field__label">Password</span>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                autoComplete="current-password"
              />
              {errors.password && (
                <span style={{ color: 'var(--error)', fontSize: '0.75rem' }}>
                  {errors.password}
                </span>
              )}
            </label>

            <label className="field" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem' }}>
              <input
                type="checkbox"
                name="rememberMe"
                checked={form.rememberMe}
                onChange={handleChange}
                style={{ width: 'auto', cursor: 'pointer' }}
              />
              <span className="field__label" style={{ margin: 0 }}>Remember me</span>
            </label>

            <div className="form__cta">
              <button
                className="btn btn--primary"
                type="submit"
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign In'}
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

          <div style={{
            marginTop: '1.5rem',
            textAlign: 'center',
            fontSize: '0.875rem',
            color: 'var(--gray-500)',
          }}>
            <button
              type="button"
              onClick={onForgotPassword}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--black)',
                fontWeight: '700',
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              Forgot password?
            </button>
          </div>

          <div className="helper" style={{ marginTop: '1.5rem' }}>
            Don't have an account? <b>Create one</b>
          </div>
        </div>
      </div>
    </div>
  )
}
