import { useState } from 'react'
import axios from 'axios'

const PASSWORD_STRENGTH_REGEX = {
  uppercase: /[A-Z]/,
  lowercase: /[a-z]/,
  number: /\d/,
}

function getPasswordStrength(password) {
  if (!password) return null
  
  let strength = 0
  if (password.length >= 8) strength++
  if (PASSWORD_STRENGTH_REGEX.uppercase.test(password)) strength++
  if (PASSWORD_STRENGTH_REGEX.lowercase.test(password)) strength++
  if (PASSWORD_STRENGTH_REGEX.number.test(password)) strength++
  
  if (strength <= 1) return 'weak'
  if (strength <= 2) return 'medium'
  return 'strong'
}

function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

function validatePassword(password) {
  const errors = []
  if (password.length < 8) errors.push('Password must be at least 8 characters')
  if (!PASSWORD_STRENGTH_REGEX.uppercase.test(password)) errors.push('Password must contain uppercase letter')
  if (!PASSWORD_STRENGTH_REGEX.lowercase.test(password)) errors.push('Password must contain lowercase letter')
  if (!PASSWORD_STRENGTH_REGEX.number.test(password)) errors.push('Password must contain number')
  return errors
}

export function RegisterModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState('')

  const passwordStrength = getPasswordStrength(form.password)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
    setApiError('')
  }

  const validate = () => {
    const newErrors = {}

    if (!form.name.trim()) {
      newErrors.name = 'Name is required'
    } else if (form.name.length > 100) {
      newErrors.name = 'Name must be less than 100 characters'
    }

    if (!form.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!validateEmail(form.email)) {
      newErrors.email = 'Invalid email format'
    }

    if (!form.password) {
      newErrors.password = 'Password is required'
    } else {
      const passwordErrors = validatePassword(form.password)
      if (passwordErrors.length > 0) {
        newErrors.password = passwordErrors[0]
      }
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
      const response = await axios.post('http://localhost:4000/api/auth/register', {
        email: form.email,
        password: form.password,
        name: form.name,
      })

      if (response.data.ok) {
        onSuccess?.()
        onClose()
      }
    } catch (error) {
      const message = error.response?.data?.error || 'Registration failed. Please try again.'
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
      aria-label="Register"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal" style={{ maxWidth: '500px' }}>
        <div className="modal__head">
          <div>
            <div className="modal__title">Create Account</div>
            <div className="modal__sub">Join us to track your orders</div>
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
              <span className="field__label">Full Name</span>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Your full name"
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
                <div style={{ marginTop: '0.5rem' }}>
                  <div style={{
                    display: 'flex',
                    gap: '0.25rem',
                    marginBottom: '0.5rem',
                  }}>
                    {['weak', 'medium', 'strong'].map(level => (
                      <div
                        key={level}
                        style={{
                          flex: 1,
                          height: '4px',
                          background: passwordStrength === level || 
                            (level === 'weak' && passwordStrength) ||
                            (level === 'medium' && (passwordStrength === 'medium' || passwordStrength === 'strong')) ||
                            (level === 'strong' && passwordStrength === 'strong')
                            ? (level === 'weak' ? '#ef4444' : level === 'medium' ? '#f59e0b' : '#22c55e')
                            : '#e5e5e5',
                          borderRadius: '2px',
                          transition: 'background 0.2s',
                        }}
                      />
                    ))}
                  </div>
                  <span style={{
                    fontSize: '0.75rem',
                    color: passwordStrength === 'weak' ? '#ef4444' : passwordStrength === 'medium' ? '#f59e0b' : '#22c55e',
                    fontWeight: '600',
                    textTransform: 'capitalize',
                  }}>
                    {passwordStrength} password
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
                {loading ? 'Creating account...' : 'Create Account'}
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
            Already have an account? <b>Log in instead</b>
          </div>
        </div>
      </div>
    </div>
  )
}
