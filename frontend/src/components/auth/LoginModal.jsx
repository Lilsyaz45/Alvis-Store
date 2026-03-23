import { useState } from 'react'
import { GoogleLoginButton } from './GoogleLoginButton'
import { apiUrl } from '../../config/api'

export function LoginModal({ onClose, onSuccess, onSwitchToRegister, onSwitchToForgot }) {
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
      [name]: type === 'checkbox' ? checked : value 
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
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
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
      const response = await fetch(apiUrl('/api/customer/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.email,
          password: form.password,
        }),
      })

      const data = await response.json()

      if (response.ok && data.ok) {
        // Save email if remember me is checked
        if (form.rememberMe) {
          localStorage.setItem('rememberEmail', form.email)
        } else {
          localStorage.removeItem('rememberEmail')
        }

        onSuccess?.(data.token)
      } else {
        setApiError(data.error || 'Login failed. Please try again.')
      }
    } catch (error) {
      setApiError('Connection error. Please try again.')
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
      <div className="modal" style={{ maxWidth: '450px' }}>
        <div className="modal__head">
          <div>
            <div className="modal__title">Welcome Back</div>
            <div className="modal__sub">Log in to your account</div>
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

          <GoogleLoginButton isLogin={true} onSuccess={onSuccess} />

          <div style={{ display: 'flex', alignItems: 'center', margin: '1rem 0', color: '#888' }}>
            <div style={{ flex: 1, height: '1px', backgroundColor: '#eaeaea' }}></div>
            <span style={{ padding: '0 1rem', fontSize: '0.875rem' }}>or</span>
            <div style={{ flex: 1, height: '1px', backgroundColor: '#eaeaea' }}></div>
          </div>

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

            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.875rem',
              cursor: 'pointer',
            }}>
              <input
                type="checkbox"
                name="rememberMe"
                checked={form.rememberMe}
                onChange={handleChange}
              />
              <span>Remember me</span>
            </label>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '-0.5rem', marginBottom: '1rem' }}>
              <button 
                type="button" 
                onClick={onSwitchToForgot}
                disabled={loading}
                style={{ background: 'none', border: 'none', color: '#666', fontSize: '0.75rem', cursor: 'pointer', textDecoration: 'underline' }}
              >
                Forgot Password?
              </button>
            </div>

            <div className="form__cta">
              <button
                className="btn btn--primary"
                type="submit"
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Log In'}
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
            Don't have an account?{' '}
            <button
              type="button"
              onClick={onSwitchToRegister}
              style={{
                background: 'none',
                border: 'none',
                fontWeight: '700',
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              Sign up
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
