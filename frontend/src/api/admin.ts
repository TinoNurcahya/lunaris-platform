import api from './axios'
import { mockAdminApi } from './mockAdmin'

// Cek apakah menggunakan mock (development mode)
const USE_MOCK = import.meta.env.DEV && false // Set ke false untuk pakai API real

export interface AdminStats {
  total_users: number
  total_quotes: number
  total_reports: number
  pending_reports: number
}

export interface Report {
  id: number
  reporter: { id: number; name: string; username: string }
  quote: { id: number; content: string; user: { id: number; name: string } }
  reason: string
  description: string | null
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed'
  created_at: string
}

export interface AdminQuote {
  id: number
  content: string
  status: 'pending' | 'approved' | 'rejected'
  user: { id: number; name: string; username: string }
  category?: { id: number; name: string; color: string; icon: string }
  tags?: { id: number; name: string; slug: string }[]
  likes_count: number
  comments_count: number
  created_at: string
}

export interface AdminUser {
  id: number
  name: string
  username: string
  email: string
  bio?: string
  role: 'user' | 'admin'
  is_banned: boolean
  is_active: boolean
  level: number
  xp: number
  quotes_count: number
  followers_count: number
  following_count: number
  created_at: string
  last_login?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
}

export interface AdminApi {
  dashboard: () => Promise<{ data: { stats: AdminStats } }>
  reports: (status?: string, page?: number, limit?: number) => Promise<{ data: PaginatedResponse<Report> }>
  updateReport: (id: number, data: { status: string; action?: string }) => Promise<{ data: { message: string; report: Report } }>
  getQuotes: (params: Record<string, unknown>) => Promise<{ data: PaginatedResponse<AdminQuote> }>
  getQuoteDetail: (id: number) => Promise<{ data: { data: AdminQuote } }>
  updateQuoteStatus: (id: number, status: 'approved' | 'rejected', note?: string) => Promise<unknown>
  updateQuote: (id: number, data: Partial<AdminQuote>) => Promise<unknown>
  deleteQuote: (id: number, permanent?: boolean) => Promise<unknown>
  bulkUpdateQuotes: (ids: number[], status: 'approved' | 'rejected') => Promise<unknown>
  getUsers: (params: Record<string, unknown>) => Promise<{ data: PaginatedResponse<AdminUser> }>
  getUserDetail: (id: number) => Promise<{ data: { data: AdminUser } }>
  updateUser: (id: number, data: FormData | Record<string, unknown>) => Promise<{ data: { message: string; user: unknown } }>
  createUser: (data: FormData | Record<string, unknown>) => Promise<{ data: { message: string; user: unknown } }>
  updateUserRole: (id: number, role: 'user' | 'admin') => Promise<unknown>
  banUser: (id: number, isBanned: boolean, reason?: string) => Promise<unknown>
  deleteUser: (id: number, permanent?: boolean) => Promise<unknown>
  resetUserPassword: (id: number) => Promise<unknown>
  updateUserLevel: (id: number, level: number, xp: number) => Promise<unknown>
  sendNotification: (data: { title: string; message: string; type: string }) => Promise<unknown>
  sendTestNotification: (data: { title: string; message: string; type: string }) => Promise<unknown>
  getNotificationHistory: (page?: number, limit?: number) => Promise<{ data: PaginatedResponse<unknown> }>
  getCategories: () => Promise<{ data: { data: unknown[] } }>
  createCategory: (data: Record<string, unknown>) => Promise<unknown>
  updateCategory: (id: number, data: Record<string, unknown>) => Promise<unknown>
  deleteCategory: (id: number) => Promise<unknown>
  getSystemStats: () => Promise<unknown>
  getActivityLogs: (page?: number, limit?: number, action?: string) => Promise<{ data: PaginatedResponse<unknown> }>
  clearCache: () => Promise<unknown>
  exportData: (type: 'users' | 'quotes' | 'reports', format?: 'csv' | 'json') => Promise<unknown>
}

// Pilih API berdasarkan mode
const selectedApi: AdminApi = (USE_MOCK ? mockAdminApi : {
  dashboard: () => api.get<{ stats: AdminStats }>('/admin/dashboard'),
  reports: (status = 'pending', page = 1, limit = 20) =>
    api.get<PaginatedResponse<Report>>('/admin/reports', { params: { status, page, limit } }),
  updateReport: (id: number, data: { status: string; action?: string }) =>
    api.put<{ message: string; report: Report }>(`/admin/reports/${id}`, data),
  getQuotes: (params: Record<string, unknown>) => api.get<PaginatedResponse<AdminQuote>>('/admin/quotes', { params }),
  getQuoteDetail: (id: number) => api.get<{ data: AdminQuote }>(`/admin/quotes/${id}`),
  updateQuoteStatus: (id: number, status: 'approved' | 'rejected', note?: string) =>
    api.patch(`/admin/quotes/${id}/status`, { status, note }),
  updateQuote: (id: number, data: Partial<AdminQuote>) => api.put(`/admin/quotes/${id}`, data),
  deleteQuote: (id: number, permanent?: boolean) =>
    api.delete(`/admin/quotes/${id}`, { params: { permanent } }),
  bulkUpdateQuotes: (ids: number[], status: 'approved' | 'rejected') =>
    api.post('/admin/quotes/bulk', { ids, status }),
  
  // Users Management
  getUsers: (params: Record<string, unknown>) => api.get<PaginatedResponse<AdminUser>>('/admin/users', { params }),
  getUserDetail: (id: number) => api.get<{ data: AdminUser }>(`/admin/users/${id}`),
  
  updateUser: (id: number, data: FormData) =>
    api.post<{ message: string; user: unknown }>(`/admin/users/${id}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  createUser: (data: FormData) =>
    api.post<{ message: string; user: unknown }>('/admin/users', data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  
  updateUserRole: (id: number, role: 'user' | 'admin') =>
    api.patch(`/admin/users/${id}/role`, { role }),
  banUser: (id: number, isBanned: boolean, reason?: string) =>
    api.patch(`/admin/users/${id}/ban`, { is_banned: isBanned, reason }),
  deleteUser: (id: number, permanent?: boolean) =>
    api.delete(`/admin/users/${id}`, { params: { permanent } }),
  resetUserPassword: (id: number) => api.post(`/admin/users/${id}/reset-password`),
  updateUserLevel: (id: number, level: number, xp: number) =>
    api.patch(`/admin/users/${id}/level`, { level, xp }),

  // ========== NOTIFICATION METHODS ==========
  sendNotification: (data: { title: string; message: string; type: string }) =>
    api.post('/admin/notifications/mass', data),
  sendTestNotification: (data: { title: string; message: string; type: string }) =>
    api.post('/admin/notifications/test', data),
  getNotificationHistory: (page = 1, limit = 20) =>
    api.get<PaginatedResponse<unknown>>('/admin/notifications/history', { params: { page, limit } }),

  // Categories Management
  getCategories: () => api.get<{ data: unknown[] }>('/admin/categories'),
  createCategory: (data: Record<string, unknown>) => api.post('/admin/categories', data),
  updateCategory: (id: number, data: Record<string, unknown>) => api.put(`/admin/categories/${id}`, data),
  deleteCategory: (id: number) => api.delete(`/admin/categories/${id}`),
  
  // System
  getSystemStats: () => api.get('/admin/system/stats'),
  getActivityLogs: (page = 1, limit = 50, action?: string) =>
    api.get<PaginatedResponse<unknown>>('/admin/activity-logs', { params: { page, limit, action } }),
  clearCache: () => api.post('/admin/system/clear-cache'),
  exportData: (type: 'users' | 'quotes' | 'reports', format: 'csv' | 'json' = 'csv') =>
    api.get(`/admin/export/${type}`, { params: { format }, responseType: 'blob' }),
}) as AdminApi

export const adminApi = selectedApi
export default adminApi