import axios from 'axios'

const apiBase = import.meta.env.VITE_API_BASE_URL || ''
const api = axios.create({
  baseURL: apiBase ? (apiBase.endsWith('/api') ? apiBase : apiBase + '/api') : '/api',
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
})

// 🔥 YANG INI DIPERBAIKI - Gunakan BASE URL yang benar
export const fetchCsrfCookie = () => {
  const csrfBase = apiBase.endsWith('/api') ? apiBase.replace(/\/api$/, '') : apiBase
  return axios.get(csrfBase + '/sanctum/csrf-cookie', { withCredentials: true })
}

api.interceptors.request.use(async (config) => {
  const method = config.method?.toLowerCase()

  if (method && ['post', 'put', 'patch', 'delete'].includes(method)) {
    await fetchCsrfCookie()
  }

  const authStorage = localStorage.getItem('auth-storage')
  if (authStorage) {
    try {
      const parsed = JSON.parse(authStorage)
      const token = parsed.state?.token
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch (e) {
      console.error('Error parsing auth storage:', e)
    }
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth-storage')
      window.dispatchEvent(new CustomEvent('auth:unauthorized'))
    }
    return Promise.reject(error)
  }
)

export default api