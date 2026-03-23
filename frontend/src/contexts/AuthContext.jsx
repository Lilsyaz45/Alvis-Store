import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null)
  const [loading, setLoading] = useState(true)

  // Initialize from localStorage on mount
  useEffect(() => {
    const token = localStorage.getItem('authToken')
    if (token) {
      fetchCustomerProfile(token)
    } else {
      setLoading(false)
    }
  }, [])

  const fetchCustomerProfile = async (token) => {
    try {
      const response = await fetch('http://localhost:4000/api/customers/profile', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        if (data.ok) {
          setCustomer(data.customer)
        }
      } else {
        // Token invalid or expired
        localStorage.removeItem('authToken')
        setCustomer(null)
      }
    } catch (err) {
      console.error('Failed to fetch customer profile:', err)
      localStorage.removeItem('authToken')
      setCustomer(null)
    } finally {
      setLoading(false)
    }
  }

  const login = (token) => {
    localStorage.setItem('authToken', token)
    fetchCustomerProfile(token)
  }

  const logout = async () => {
    try {
      const token = localStorage.getItem('authToken')
      if (token) {
        // Call backend to log the logout event
        await fetch('http://localhost:4000/api/customer/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        }).catch(() => {})
      }
    } finally {
      localStorage.removeItem('authToken')
      setCustomer(null)
    }
  }

  const updateCustomer = (updatedData) => {
    setCustomer(prev => ({ ...prev, ...updatedData }))
  }

  // --- New Feature Methods ---

  const updateProfile = async (profileData) => {
    const token = localStorage.getItem('authToken')
    if (!token) return { ok: false, error: 'Not authenticated' }

    try {
      const res = await fetch('http://localhost:4000/api/customers/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(profileData)
      })
      const data = await res.json()
      if (data.ok) {
        setCustomer(data.customer)
      }
      return data
    } catch (error) {
      console.error('Update profile error:', error)
      return { ok: false, error: 'Failed to update profile' }
    }
  }

  const changePassword = async (passwordData) => {
    const token = localStorage.getItem('authToken')
    if (!token) return { ok: false, error: 'Not authenticated' }

    try {
      const res = await fetch('http://localhost:4000/api/customers/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(passwordData)
      })
      const data = await res.json()
      
      // If successful, require re-login for security (optional based on UX)
      // For now we just return the result
      return data
    } catch (error) {
      console.error('Change password error:', error)
      return { ok: false, error: 'Failed to change password' }
    }
  }

  const linkGoogleAccount = async (googleToken) => {
    const token = localStorage.getItem('authToken')
    if (!token) return { ok: false, error: 'Not authenticated' }

    try {
      const res = await fetch('http://localhost:4000/api/customers/link-google', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ token: googleToken })
      })
      const data = await res.json()
      if (data.ok) {
        // Refetch profile to get the new linked account info
        await fetchCustomerProfile(token)
      }
      return data
    } catch (error) {
      console.error('Link Google error:', error)
      return { ok: false, error: 'Failed to link Google account' }
    }
  }

  const unlinkGoogleAccount = async (password) => {
    const token = localStorage.getItem('authToken')
    if (!token) return { ok: false, error: 'Not authenticated' }

    try {
      const res = await fetch('http://localhost:4000/api/customers/unlink-google', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ password })
      })
      const data = await res.json()
      if (data.ok) {
        // Refetch profile
        await fetchCustomerProfile(token)
      }
      return data
    } catch (error) {
      console.error('Unlink Google error:', error)
      return { ok: false, error: 'Failed to unlink Google account' }
    }
  }

  const value = {
    customer,
    loading,
    isAuthenticated: !!customer,
    login,
    logout,
    updateCustomer,
    updateProfile,
    changePassword,
    linkGoogleAccount,
    unlinkGoogleAccount
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
