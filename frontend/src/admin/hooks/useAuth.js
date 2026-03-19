import { useState, useEffect } from 'react'
import { adminApi } from '../utils/api'
import { setToken, removeToken, getToken } from '../utils/auth'

export function useAuth() {
  const [admin, setAdmin] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (getToken()) {
      verifyToken()
    } else {
      setLoading(false)
    }
  }, [])

  async function verifyToken() {
    try {
      const data = await adminApi.auth.verify()
      setAdmin(data.admin)
    } catch (err) {
      removeToken()
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function login(username, password) {
    try {
      setError(null)
      const data = await adminApi.auth.login(username, password)
      setToken(data.token)
      setAdmin(data.admin)
      return true
    } catch (err) {
      setError(err.message)
      return false
    }
  }

  async function logout() {
    try {
      await adminApi.auth.logout()
    } catch (err) {
      console.error('Logout error:', err)
    } finally {
      removeToken()
      setAdmin(null)
    }
  }

  return { admin, loading, error, login, logout }
}
