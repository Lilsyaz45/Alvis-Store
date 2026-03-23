import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'

export function UnlinkGoogleModal({ onClose }) {
  const { unlinkGoogleAccount } = useAuth()
  
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    
    if (!password) {
      setError('Please enter your password to confirm.')
      return
    }

    setLoading(true)
    const result = await unlinkGoogleAccount(password)
    
    if (result.ok) {
      setSuccess('Account unlinked successfully.')
      setTimeout(() => {
        onClose()
      }, 1500)
    } else {
      setError(result.error || 'Failed to unlink account.')
    }
    setLoading(false)
  }

  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal" style={{ maxWidth: '400px' }}>
        <button className="modal__close" onClick={onClose} aria-label="Close modal">×</button>
        <h2 style={{ marginTop: 0, marginBottom: '0.5rem' }}>Unlink Google Account</h2>
        <p style={{ color: '#666', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
          To confirm unlinking, please enter your current password.
        </p>
        
        {error && (
          <div style={{ backgroundColor: '#f8d7da', color: '#721c24', padding: '0.75rem', borderRadius: '4px', marginBottom: '1rem', fontSize: '0.875rem' }}>
            {error}
          </div>
        )}

        {success && (
          <div style={{ backgroundColor: '#d4edda', color: '#155724', padding: '0.75rem', borderRadius: '4px', marginBottom: '1rem', fontSize: '0.875rem' }}>
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Current Password *</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px', boxSizing: 'border-box' }}
              required
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <button 
              type="button" 
              onClick={onClose}
              style={{ flex: 1, padding: '0.75rem', background: '#fff', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}
              disabled={loading}
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="button button--primary"
              style={{ flex: 1, padding: '0.75rem', background: '#dc3545', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}
              disabled={loading}
            >
              {loading ? 'Unlinking...' : 'Unlink Account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
