import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { quotesApi, QuoteFilters } from '@/api/quotes'
import { toast } from 'sonner'

export const queryKeys = {
  quotes: 'quotes',
  quoteList: (filters: QuoteFilters) => ['quotes', 'list', filters] as const,
  quoteDetail: (id: number) => ['quotes', 'detail', id] as const,
  topToday: ['quotes', 'top-today'] as const,
  quoteOfDay: ['quotes', 'quote-of-day'] as const,
  trendingSongs: ['quotes', 'trending-songs'] as const,
}

export function useQuotesList(filters: QuoteFilters) {
  return useQuery({
    queryKey: queryKeys.quoteList(filters),
    queryFn: async () => {
      const { data } = await quotesApi.list(filters)
      return data
    },
  })
}

export function useQuoteDetail(id: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.quoteDetail(id),
    queryFn: async () => {
      const { data } = await quotesApi.show(id)
      return data.data
    },
    enabled: enabled && !!id,
  })
}

export function useCreateQuote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: quotesApi.create,
    onSuccess: () => {
      toast.success('Quote berhasil dipublikasikan!')
      queryClient.invalidateQueries({ queryKey: [queryKeys.quotes] })
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Gagal mempublikasikan quote.'
      toast.error(msg)
    },
  })
}

export function useUpdateQuote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof quotesApi.update>[1] }) =>
      quotesApi.update(id, data),
    onSuccess: (data, variables) => {
      toast.success('Quote berhasil diperbarui!')
      queryClient.invalidateQueries({ queryKey: [queryKeys.quotes] })
      queryClient.invalidateQueries({ queryKey: queryKeys.quoteDetail(variables.id) })
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Gagal memperbarui quote.'
      toast.error(msg)
    },
  })
}

export function useDeleteQuote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: quotesApi.delete,
    onSuccess: () => {
      toast.success('Quote berhasil dihapus.')
      queryClient.invalidateQueries({ queryKey: [queryKeys.quotes] })
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Gagal menghapus quote.'
      toast.error(msg)
    },
  })
}
