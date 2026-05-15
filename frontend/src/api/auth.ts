import api from './axios'
import type { AuthResponse, User } from '@/types'

export const authApi = {
  register: (data: {
    name: string
    username: string
    email: string
    password: string
    password_confirmation: string
  }) => api.post<AuthResponse>('/register', data),

  login: (data: { email: string; password: string; remember?: boolean }) =>
    api.post<AuthResponse>('/login', data),

  logout: () => api.post('/logout'),

  me: () => api.get<{ user: User | null }>('/me'),

  updateProfile: (data: FormData) =>
    api.post<{ message: string; user: User }>('/profile', data),
}
