import { useQuery } from '@tanstack/react-query'
import { categoriesApi } from '@/api/comments' // Categories api is currently exported from comments.ts

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await categoriesApi.list()
      return data.data
    },
    staleTime: 1000 * 60 * 60, // Categories don't change often, cache for 1 hour
  })
}
