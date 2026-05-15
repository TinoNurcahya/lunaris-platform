import { useMutation, useQueryClient } from '@tanstack/react-query'
import { quotesApi } from '@/api/quotes'
import { toast } from 'sonner'

export function useVoteQuote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ quoteId, type }: { quoteId: number; type: 'like' | 'dislike' }) => 
      quotesApi.vote(quoteId, type),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quotes'] })
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Gagal memberikan vote.'
      toast.error(msg)
    }
  })
}

export function useRemoveVote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: quotesApi.removeVote,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quotes'] })
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Gagal menghapus vote.'
      toast.error(msg)
    }
  })
}

export function useBookmarkQuote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: quotesApi.bookmark,
    onSuccess: () => {
      toast.success('Quote ditambahkan ke bookmark.')
      queryClient.invalidateQueries({ queryKey: ['quotes'] })
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] })
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Gagal menambahkan bookmark.'
      toast.error(msg)
    }
  })
}

export function useRemoveBookmark() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: quotesApi.removeBookmark,
    onSuccess: () => {
      toast.success('Bookmark dihapus.')
      queryClient.invalidateQueries({ queryKey: ['quotes'] })
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] })
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Gagal menghapus bookmark.'
      toast.error(msg)
    }
  })
}

export function useReportQuote() {
  return useMutation({
    mutationFn: ({ quoteId, data }: { quoteId: number; data: { reason: string; description?: string } }) =>
      quotesApi.report(quoteId, data),
    onSuccess: () => {
      toast.success('Laporan berhasil dikirim. Terima kasih!')
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Gagal mengirim laporan.'
      toast.error(msg)
    }
  })
}
