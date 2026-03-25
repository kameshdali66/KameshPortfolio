/**
 * ProtectedRoute — Redirects unauthenticated users to the admin login page.
 * Validates that a JWT token exists in localStorage.
 */
import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import LoadingSpinner from './LoadingSpinner'

export default function ProtectedRoute({ children }) {
  const [status, setStatus] = useState('checking') // checking | authenticated | unauthenticated
  const location = useLocation()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      setStatus('unauthenticated')
      return
    }

    // Basic JWT expiry check (decode payload without verification)
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      const now = Math.floor(Date.now() / 1000)
      if (payload.exp && payload.exp < now) {
        localStorage.removeItem('token')
        setStatus('unauthenticated')
        return
      }
    } catch {
      localStorage.removeItem('token')
      setStatus('unauthenticated')
      return
    }

    setStatus('authenticated')
  }, [location])

  if (status === 'checking') return <LoadingSpinner />
  if (status === 'unauthenticated') return <Navigate to="/admin" replace />

  return children
}
