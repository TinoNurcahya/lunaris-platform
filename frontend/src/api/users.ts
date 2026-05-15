import api from './axios'
import type { User, PaginatedResponse } from '@/types'

export const usersApi = {
  show: (id: number) =>
    api.get<{ user: User }>(`/users/${id}`),

  followers: (id: number, page = 1) =>
    api.get<PaginatedResponse<User>>(`/users/${id}/followers`, { params: { page } }),

  following: (id: number, page = 1) =>
    api.get<PaginatedResponse<User>>(`/users/${id}/following`, { params: { page } }),

  follow: (id: number) =>
    api.post<{ message: string; is_following: boolean }>(`/users/${id}/follow`),

  unfollow: (id: number) =>
    api.delete<{ message: string; is_following: boolean }>(`/users/${id}/follow`),

  leaderboard: () =>
    api.get<{ data: User[] }>('/leaderboard'),

  update: (id: number, data: FormData) =>
    api.post<{ message: string; user: User }>(`/admin/users/${id}`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
}
