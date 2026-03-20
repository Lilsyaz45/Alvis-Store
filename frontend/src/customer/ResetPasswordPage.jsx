import { useState, useEffect } from 'react'
import axios from 'axios'
import { useNavigate, useSearchParams } from 'react-router-dom'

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

function validatePassword(password) {
  const errors = []
  if (password.length < 8) errors.push('Password must be at least 8 characters')
  if (!PASSWORD_STRENGTH_REGEX.uppercase.test(password)) errors.push('Password must contain uppercase letter')
  if (!PASSWORD_STRENGTH_REGEX.lowercase.test(password)) errors.push('Password must contain lowercase letter')
  if (!PASSWORD_STRENGTH_REGEX.number.test(password)) errors.push('Password must contain number')
  return errors
}

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')

  const [form, setForm] = useState({
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState('')
  const [success, setSuccess] = useState(false)
  const [validating, setValidating] = useState(true)
  const [tokenValid, setTokenValid] = useState(false)

  const passwordStrength = getPasswordStrength(form.password)

  useEffect(() => {
    if (!token) {
      setApiError('Invalid reset link. Please request a new one.')
      setValidating(false)
      return
    }

    // Token validation would happen on submit
    setTokenValid(true)
    setValidating(false)
  }, [token])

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
      const response = await axios.post('http://localhost:4000/api/auth/reset-password', {
        token,
        newPassword: form.password,
      })

      if (response.data.ok) {
        setSuccess(true)
        setTimeout(() => {
          navigate('/login')
        }, 2000)
      }
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to reset password. Please try again.'
      setApiError(message)
    } finally {
      setLoading(false)
    }
  }

  if (validating) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Loading...</div>
        </div>
      </div>
    )
  }

  if (success) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
      }}>
        <div style={{
          maxWidth: '500px',
          textAlign: 'center',
          padding: '2rem',
          background: 'var(--gray-100)',
          border: '1px solid var(--gray-200)',
        }}>
          <div style={{
            fontSize: '3rem',
            marginBottom: '1rem',
            color: 'var(--success)',
          }}>
            ✓
          </div>
          <h1 style={{
            fontSize: '1.5rem',
            fontWeight: '900',
            marginBottom: '0.5rem',
            textTransform: 'uppercase',
          }}>
            Password Reset Successful
          </h1>
          <p style={{
            color: 'var(--gray-500)',
            marginBottom: '1.5rem',
          }}>
            Your password has been reset. Redirecting to login...
          </p>
        </div>
      </div>
    )
  }

  if (!tokenValid) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
      }}>
        <div style={{
          maxWidth: '500px',
          textAlign: 'center',
          padding: '2rem',
          background: 'var(--gray-100)',
          border: '1px solid var(--gray-200)',
        }}>
          <div style={{
            fontSize: '3rem',
            marginBottom: '1rem',
            color: 'var(--error)',
          }}>
            ✕
          </div>
          <h1 style={{
            fontSize: '1.5rem',
            fontWeight: '900',
            marginBottom: '0.5rem',
            textTransform: 'uppercase',
          }}>
            Invalid Reset Link
          </h1>
          <p style={{
            color: 'var(--gray-500)',
            marginBottom: '1.5rem',
          }}>
            {apiError}
          </p>
          <button
            className="btn btn--primary"
            onClick={() => navigate('/forgot-password')}
          >
            Request New Link
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
      background: 'var(--gray-50)',
    }}>
      <div style={{
        maxWidth: '500px',
        width: '100%',
        background: 'var(--white)',
        border: '1px solid var(--gray-200)',
        padding: '2rem',
      }}>
        <h1 style={{
          fontSize: '1.5rem',
          fontWeight: '900',
          textTransform: 'uppercase',
          marginBottom: '0.5rem',
          letterSpacing: '-0.01em',
        }}>
          Reset Password
        </h1>
        <p style={{
          fontSize: '0.875rem',
          color: 'var(--gray-500)',
          marginBottom: '2rem',
        }}>
          Enter your new password below
        </p>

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
            <span className="field__label">New Password</span>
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

          <button
            className="btn btn--primary"
            type="submit"
            disabled={loading}
            style={{ width: '100%' }}
          >
            {loading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
      </div>
    </div>
  )
}
