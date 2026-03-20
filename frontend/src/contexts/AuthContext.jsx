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

  const logout = () => {
    localStorage.removeItem('authToken')
    setCustomer(null)
  }

  const updateCustomer = (updatedData) => {
    setCustomer(prev => ({ ...prev, ...updatedData }))
  }

  const value = {
    customer,
    loading,
    isAuthenticated: !!customer,
    login,
    logout,
    updateCustomer,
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
