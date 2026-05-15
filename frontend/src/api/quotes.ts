import api from './axios'
import type { Quote, PaginatedResponse, VoteResponse } from '@/types'

export interface QuoteFilters {
  sort?: 'latest' | 'top' | 'trending' | 'oldest' | 'feed'
  category?: string
  tag?: string
  q?: string
  page?: number
  user_id?: number
}

export const quotesApi = {
  list: (filters: QuoteFilters = {}) =>
    api.get<PaginatedResponse<Quote>>('/quotes', { params: filters }),

  show: (id: number) =>
    api.get<{ data: Quote }>(`/quotes/${id}`),

  create: (data: {
    content: string
    category_id: number
    song_title?: string
    song_artist?: string
    song_lyric_snippet?: string
    spotify_url?: string
    bg_color?: string
    tags?: string[]
  }) => api.post<{ message: string; quote: Quote }>('/quotes', data),

  update: (id: number, data: Partial<Parameters<typeof quotesApi.create>[0]>) =>
    api.put<{ message: string; quote: Quote }>(`/quotes/${id}`, data),

  delete: (id: number) =>
    api.delete(`/quotes/${id}`),

  random: () =>
    api.get<{ data: Quote }>('/quotes/random'),

  topToday: () =>
    api.get<{ data: Quote[] }>('/quotes/top-today'),

  quoteOfDay: () =>
    api.get<{ quote: Quote | null }>('/quotes/quote-of-day'),

  trendingSongs: () =>
    api.get<{ data: { song_title: string; song_artist: string; count: number }[] }>('/quotes/trending-songs'),

  // Interactions
  vote: (quoteId: number, type: 'like' | 'dislike') =>
    api.post<VoteResponse>(`/quotes/${quoteId}/vote`, { type }),

  removeVote: (quoteId: number) =>
    api.delete<VoteResponse>(`/quotes/${quoteId}/vote`),

  bookmark: (quoteId: number) =>
    api.post(`/quotes/${quoteId}/bookmark`),

  removeBookmark: (quoteId: number) =>
    api.delete(`/quotes/${quoteId}/bookmark`),

  report: (quoteId: number, data: { reason: string; description?: string }) =>
    api.post(`/quotes/${quoteId}/report`, data),
}
