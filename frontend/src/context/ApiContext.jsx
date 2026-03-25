import axios from 'axios'

// Use Vite proxy in dev (relative URL), explicit URL only in production
const API_BASE = import.meta.env.VITE_API_URL || ''

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      // Only redirect if on an admin page
      if (window.location.pathname.startsWith('/admin')) {
        window.location.href = '/admin'
      }
    }
    return Promise.reject(error)
  }
)

// Auth
export const login = (data) => api.post('/api/auth/login', data)

// Public endpoints
export const getProjects = () => api.get('/api/projects')
export const getBlogPosts = () => api.get('/api/blog')
export const getBlogPost = (id) => api.get(`/api/blog/${id}`)
export const getSkills = () => api.get('/api/skills')
export const getExperience = () => api.get('/api/experience')
export const getAvailableSlots = (dateStr) => api.get(`/api/available-slots?date_str=${dateStr}`)
export const createBooking = (data) => api.post('/api/bookings', data)
export const createContact = (data) => api.post('/api/contact', data)

// Admin endpoints — extract .items from paginated responses
export const adminGetProjects = () => api.get('/api/admin/projects')
export const adminCreateProject = (data) => api.post('/api/admin/projects', data)
export const adminUpdateProject = (id, data) => api.put(`/api/admin/projects/${id}`, data)
export const adminDeleteProject = (id) => api.delete(`/api/admin/projects/${id}`)

export const adminGetBlogs = () => api.get('/api/admin/blog')
export const adminCreateBlog = (data) => api.post('/api/admin/blog', data)
export const adminUpdateBlog = (id, data) => api.put(`/api/admin/blog/${id}`, data)
export const adminDeleteBlog = (id) => api.delete(`/api/admin/blog/${id}`)

export const adminGetSkills = () => api.get('/api/admin/skills')
export const adminCreateSkill = (data) => api.post('/api/admin/skills', data)
export const adminUpdateSkill = (id, data) => api.put(`/api/admin/skills/${id}`, data)
export const adminDeleteSkill = (id) => api.delete(`/api/admin/skills/${id}`)

export const adminGetExperience = () => api.get('/api/admin/experience')
export const adminCreateExperience = (data) => api.post('/api/admin/experience', data)
export const adminUpdateExperience = (id, data) => api.put(`/api/admin/experience/${id}`, data)
export const adminDeleteExperience = (id) => api.delete(`/api/admin/experience/${id}`)

export const adminGetBookings = () => api.get('/api/admin/bookings')
export const adminUpdateBooking = (id, data) => api.put(`/api/admin/bookings/${id}`, data)

export const adminGetMessages = () => api.get('/api/admin/messages')
export const adminDeleteMessage = (id) => api.delete(`/api/admin/messages/${id}`)

export default api