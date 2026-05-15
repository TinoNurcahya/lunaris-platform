import { useAuthStore } from '@/stores/authStore'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { authApi } from '@/api/auth'
import { toast } from 'sonner'

export function useAuth() {
  const store = useAuthStore()
  
  return {
    user: store.user,
    token: store.token,
    isAuthenticated: store.isAuthenticated,
    isLoading: store.isLoading,
    login: store.login,
    register: store.register,
    logout: store.logout,
    updateProfile: store.updateProfile,
    initialize: store.initialize
  }
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  const { initialize } = useAuthStore()

  return useMutation({
    mutationFn: (data: FormData) => authApi.updateProfile(data),
    onSuccess: (response) => {
      toast.success(response.message || 'Profil berhasil diperbarui')
      // Refresh auth state to get new avatar/name
      initialize()
      queryClient.invalidateQueries({ queryKey: ['quotes'] })
      queryClient.invalidateQueries({ queryKey: ['profile'] })
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Gagal memperbarui profil'
      toast.error(msg)
    }
  })
}
