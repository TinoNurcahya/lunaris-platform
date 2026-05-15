import api from './axios'
import type { Comment, PaginatedResponse, Category } from '@/types'

export const commentsApi = {
  list: (quoteId: number, page = 1) =>
    api.get<PaginatedResponse<Comment>>(`/quotes/${quoteId}/comments`, { params: { page } }),

  create: (quoteId: number, content: string) =>
    api.post<{ message: string; comment: Comment }>(`/quotes/${quoteId}/comments`, { content }),

  delete: (commentId: number) =>
    api.delete(`/comments/${commentId}`),
}

export const categoriesApi = {
  list: () => api.get<{ data: Category[] }>('/categories'),
}
