import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { login } from '../context/ApiContext'

const AdminLogin = () => {
  const [formData, setFormData] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    document.title = 'Admin Login | Kamesh Dali'
  }, [])

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      // Basic expiry check
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        const now = Math.floor(Date.now() / 1000)
        if (payload.exp && payload.exp > now) {
          navigate('/admin/dashboard')
          return
        }
        localStorage.removeItem('token')
      } catch {
        localStorage.removeItem('token')
      }
    }
  }, [navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const form = new URLSearchParams()
      form.append('username', formData.username)
      form.append('password', formData.password)

      const res = await login(form)
      localStorage.setItem('token', res.data.access_token)
      navigate('/admin/dashboard')
    } catch (err) {
      setError('Invalid username or password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-16">
      <div className="w-full max-w-md px-4">
        <div className="bg-bg-surface rounded-xl p-8 border border-slate-700">
          <h1 className="text-2xl font-bold text-center mb-8">Admin Login</h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="admin-username" className="block text-sm font-medium mb-2">Username</label>
              <input
                id="admin-username"
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className="input-field"
                required
                autoComplete="username"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-medium mb-2">Password</label>
              <input
                id="admin-password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="input-field"
                required
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div className="text-red-400 text-sm" role="alert">{error}</div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3 disabled:opacity-50"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default AdminLogin