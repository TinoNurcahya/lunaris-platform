import api from './axios'
import type { Quote, PaginatedResponse, User } from '@/types'

export const profileApi = {
  getLiked: (userId: number, page = 1) =>
    api.get<PaginatedResponse<Quote>>(`/users/${userId}/liked`, { params: { page } }),

  getDisliked: (userId: number, page = 1) =>
    api.get<PaginatedResponse<Quote>>(`/users/${userId}/disliked`, { params: { page } }),

  getCommented: (userId: number, page = 1) =>
    api.get<PaginatedResponse<Quote>>(`/users/${userId}/commented`, { params: { page } }),

  update: (data: FormData) =>
    api.post<{ message: string; user: User }>('/profile', data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
}