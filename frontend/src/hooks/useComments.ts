import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { commentsApi } from '@/api/comments'
import { toast } from 'sonner'

export function useComments(quoteId: number, page = 1) {
  return useQuery({
    queryKey: ['comments', quoteId, page],
    queryFn: async () => {
      const { data } = await commentsApi.list(quoteId, page)
      return data
    },
    enabled: !!quoteId,
  })
}

export function useCreateComment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ quoteId, content }: { quoteId: number; content: string }) =>
      commentsApi.create(quoteId, content),
    onSuccess: (_, variables) => {
      toast.success('Komentar berhasil ditambahkan!')
      queryClient.invalidateQueries({ queryKey: ['comments', variables.quoteId] })
      queryClient.invalidateQueries({ queryKey: ['quotes', 'detail', variables.quoteId] })
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Gagal menambahkan komentar.'
      toast.error(msg)
    },
  })
}

export function useDeleteComment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ commentId, quoteId }: { commentId: number, quoteId: number }) =>
      commentsApi.delete(commentId),
    onSuccess: (_, variables) => {
      toast.success('Komentar berhasil dihapus.')
      queryClient.invalidateQueries({ queryKey: ['comments', variables.quoteId] })
      queryClient.invalidateQueries({ queryKey: ['quotes', 'detail', variables.quoteId] })
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Gagal menghapus komentar.'
      toast.error(msg)
    },
  })
}
