import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const CustomerContext = createContext()

export function CustomerProvider({ children }) {
  const [customer, setCustomer] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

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
      const response = await axios.get('http://localhost:4000/api/customers/profile', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.data.ok) {
        setCustomer(response.data.customer)
        setError(null)
      }
    } catch (err) {
      console.error('Failed to fetch customer profile:', err)
      localStorage.removeItem('authToken')
      setCustomer(null)
      setError(err.message)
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
    localStorage.removeItem('rememberEmail')
    setCustomer(null)
    setError(null)
  }

  const updateCustomer = (updatedData) => {
    setCustomer(prev => ({ ...prev, ...updatedData }))
  }

  const value = {
    customer,
    loading,
    error,
    isAuthenticated: !!customer,
    login,
    logout,
    updateCustomer,
  }

  return (
    <CustomerContext.Provider value={value}>
      {children}
    </CustomerContext.Provider>
  )
}

export function useCustomer() {
  const context = useContext(CustomerContext)
  if (!context) {
    throw new Error('useCustomer must be used within CustomerProvider')
  }
  return context
}
