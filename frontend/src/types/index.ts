// ===========================
// Type definitions for Lunaris
// ===========================

export interface User {
  id: number
  name: string
  username: string
  email?: string
  avatar_url: string | null
  bio: string | null
  xp: number
  level: number
  role: 'user' | 'admin'
  quotes_count?: number
  followers_count?: number
  following_count?: number
  is_following?: boolean
  created_at: string
}

export interface Category {
  id: number
  name: string
  slug: string
  icon: string
  color: string
  quotes_count?: number
}

export interface Tag {
  id: number
  name: string
  slug: string
}

export interface Quote {
  id: number
  content: string
  song_title: string | null
  song_artist: string | null
  song_lyric_snippet: string | null
  spotify_url: string | null
  bg_color: string
  likes_count: number
  dislikes_count: number
  comments_count: number
  is_quote_of_day: boolean
  status: 'pending' | 'approved' | 'rejected'
  user_id: number
  created_at: string
  updated_at: string
  user?: User
  category?: Category
  tags?: Tag[]
  user_vote?: 'like' | 'dislike' | null
  is_bookmarked?: boolean
  is_owner?: boolean
}

export interface Comment {
  id: number
  content: string
  user?: User
  created_at: string
  is_owner?: boolean
}

export interface PaginatedResponse<T> {
  data: T[]
  links: {
    first: string
    last: string
    prev: string | null
    next: string | null
  }
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
}

export interface VoteResponse {
  message: string
  likes_count: number
  dislikes_count: number
  user_vote: 'like' | 'dislike' | null
}

export interface AuthResponse {
  message: string
  user: User
  token: string
}
