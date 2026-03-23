import { useState } from 'react'
import { GoogleLoginButton } from './GoogleLoginButton'
import { apiUrl } from '../../config/api'

export function RegisterModal({ onClose, onSuccess, onSwitchToLogin }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState('')
  const [passwordStrength, setPasswordStrength] = useState(0)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
    
    if (name === 'password') {
      calculatePasswordStrength(value)
    }
    
    setApiError('')
  }

  const calculatePasswordStrength = (password) => {
    let strength = 0
    if (password.length >= 8) strength++
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++
    if (/\d/.test(password)) strength++
    if (/[^a-zA-Z\d]/.test(password)) strength++
    setPasswordStrength(strength)
  }

  const getPasswordStrengthLabel = () => {
    const labels = ['', 'Weak', 'Fair', 'Good', 'Strong']
    return labels[passwordStrength] || ''
  }

  const getPasswordStrengthColor = () => {
    const colors = ['', '#ef4444', '#f97316', '#eab308', '#22c55e']
    return colors[passwordStrength] || ''
  }

  const validate = () => {
    const newErrors = {}

    if (!form.name.trim()) {
      newErrors.name = 'Name is required'
    }

    if (!form.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'Invalid email format'
    }

    if (!form.phone.trim()) {
      newErrors.phone = 'Phone is required'
    } else if (!/^\d{7,}$/.test(form.phone.replace(/\D/g, ''))) {
      newErrors.phone = 'Invalid phone format'
    }

    if (!form.address.trim()) {
      newErrors.address = 'Address is required'
    }

    if (!form.password) {
      newErrors.password = 'Password is required'
    } else if (form.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters'
    }

    if (!form.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm password'
    } else if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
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
      const response = await fetch(apiUrl('/api/customer/auth/register'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          address: form.address,
          password: form.password,
        }),
      })

      const data = await response.json()

      if (response.ok && data.ok) {
        onSuccess?.(data.token)
      } else {
        setApiError(data.error || 'Registration failed. Please try again.')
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
      aria-label="Register"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal" style={{ maxWidth: '500px' }}>
        <div className="modal__head">
          <div>
            <div className="modal__title">Create Account</div>
            <div className="modal__sub">Join us to start shopping</div>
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

          <GoogleLoginButton isLogin={false} onSuccess={onSuccess} />

          <div style={{ display: 'flex', alignItems: 'center', margin: '1rem 0', color: '#888' }}>
            <div style={{ flex: 1, height: '1px', backgroundColor: '#eaeaea' }}></div>
            <span style={{ padding: '0 1rem', fontSize: '0.875rem' }}>or</span>
            <div style={{ flex: 1, height: '1px', backgroundColor: '#eaeaea' }}></div>
          </div>

          <form className="form" onSubmit={handleSubmit}>
            <label className="field">
              <span className="field__label">Full Name</span>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="John Doe"
                autoComplete="name"
              />
              {errors.name && (
                <span style={{ color: 'var(--error)', fontSize: '0.75rem' }}>
                  {errors.name}
                </span>
              )}
            </label>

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
              <span className="field__label">Phone</span>
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="+1 (555) 000-0000"
                autoComplete="tel"
              />
              {errors.phone && (
                <span style={{ color: 'var(--error)', fontSize: '0.75rem' }}>
                  {errors.phone}
                </span>
              )}
            </label>

            <label className="field">
              <span className="field__label">Address</span>
              <textarea
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="123 Main St, City, Country"
                autoComplete="street-address"
                rows="3"
                style={{ resize: 'vertical' }}
              />
              {errors.address && (
                <span style={{ color: 'var(--error)', fontSize: '0.75rem' }}>
                  {errors.address}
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
                autoComplete="new-password"
              />
              {form.password && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  marginTop: '0.5rem',
                  fontSize: '0.75rem',
                }}>
                  <div style={{
                    display: 'flex',
                    gap: '2px',
                  }}>
                    {[1, 2, 3, 4].map(i => (
                      <div
                        key={i}
                        style={{
                          width: '4px',
                          height: '4px',
                          borderRadius: '2px',
                          background: i <= passwordStrength ? getPasswordStrengthColor() : '#e5e7eb',
                        }}
                      />
                    ))}
                  </div>
                  <span style={{ color: getPasswordStrengthColor() }}>
                    {getPasswordStrengthLabel()}
                  </span>
                </div>
              )}
              {errors.password && (
                <span style={{ color: 'var(--error)', fontSize: '0.75rem' }}>
                  {errors.password}
                </span>
              )}
            </label>

            <label className="field">
              <span className="field__label">Confirm Password</span>
              <input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                autoComplete="new-password"
              />
              {errors.confirmPassword && (
                <span style={{ color: 'var(--error)', fontSize: '0.75rem' }}>
                  {errors.confirmPassword}
                </span>
              )}
            </label>

            <div className="form__cta">
              <button
                className="btn btn--primary"
                type="submit"
                disabled={loading}
              >
                {loading ? 'Creating Account...' : 'Sign Up'}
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
            Already have an account?{' '}
            <button
              type="button"
              onClick={onSwitchToLogin}
              style={{
                background: 'none',
                border: 'none',
                fontWeight: '700',
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              Log in
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
