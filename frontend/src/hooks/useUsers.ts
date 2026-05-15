import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { usersApi } from '@/api/users'
import { profileApi } from '@/api/profile'
import { toast } from 'sonner'

export const userQueryKeys = {
  detail: (id: number) => ['users', 'detail', id] as const,
  followers: (id: number, page: number) => ['users', 'followers', id, page] as const,
  following: (id: number, page: number) => ['users', 'following', id, page] as const,
  leaderboard: ['leaderboard'] as const,
  likedQuotes: (id: number, page: number) => ['users', 'liked', id, page] as const,
  commentedQuotes: (id: number, page: number) => ['users', 'commented', id, page] as const,
}

export function useUserDetail(id: number, enabled = true) {
  return useQuery({
    queryKey: userQueryKeys.detail(id),
    queryFn: async () => {
      const { data } = await usersApi.show(id)
      return data.user
    },
    enabled: enabled && !!id,
  })
}

export function useFollowUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (userId: number) => usersApi.follow(userId),
    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({ queryKey: ['users', 'detail', userId] })
      queryClient.invalidateQueries({ queryKey: ['users', 'followers', userId] })
      queryClient.invalidateQueries({ queryKey: ['users', 'following'] })
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Gagal mengikuti user.'
      toast.error(msg)
    }
  })
}

export function useUnfollowUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (userId: number) => usersApi.unfollow(userId),
    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({ queryKey: ['users', 'detail', userId] })
      queryClient.invalidateQueries({ queryKey: ['users', 'followers', userId] })
      queryClient.invalidateQueries({ queryKey: ['users', 'following'] })
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Gagal batal mengikuti user.'
      toast.error(msg)
    }
  })
}

export function useLeaderboard() {
  return useQuery({
    queryKey: userQueryKeys.leaderboard,
    queryFn: async () => {
      const { data } = await usersApi.leaderboard()
      return data.data
    }
  })
}

export function useUserLikedQuotes(userId: number, page = 1) {
  return useQuery({
    queryKey: userQueryKeys.likedQuotes(userId, page),
    queryFn: async () => {
      const { data } = await profileApi.getLiked(userId, page)
      return data
    },
    enabled: !!userId,
  })
}

export function useUserCommentedQuotes(userId: number, page = 1) {
  return useQuery({
    queryKey: userQueryKeys.commentedQuotes(userId, page),
    queryFn: async () => {
      const { data } = await profileApi.getCommented(userId, page)
      return data
    },
    enabled: !!userId,
  })
}
