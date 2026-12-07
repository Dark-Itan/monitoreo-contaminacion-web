import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { getApiErrorMessage } from '@/api/client'
import type { LoginRequest } from '@/api/types'
import { getMe, login as loginApi, logout as logoutApi } from '../api/auth.api'
import { useAuthStore, selectIsAuthenticated } from '@/store/auth.store'

export const authKeys = {
  me: ['auth', 'me'] as const,
}

export function useAuth() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const token = useAuthStore((s) => s.token)
  const user = useAuthStore((s) => s.user)
  const isAuthenticated = useAuthStore(selectIsAuthenticated)
  const setSession = useAuthStore((s) => s.setSession)
  const clearSession = useAuthStore((s) => s.clearSession)

  // Hidrata/valida el perfil cuando hay token (sobrevive refresh).
  const meQuery = useQuery({
    queryKey: authKeys.me,
    queryFn: getMe,
    enabled: Boolean(token),
    staleTime: 5 * 60 * 1000,
    retry: false,
  })

  const loginMutation = useMutation({
    mutationFn: (payload: LoginRequest) => loginApi(payload),
    onSuccess: (data) => {
      setSession(data.access_token, data.user)
      queryClient.setQueryData(authKeys.me, data.user)
      toast.success(`Bienvenido, ${data.user.full_name.split(' ')[0]}`)
      navigate('/', { replace: true })
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error))
    },
  })

  const logoutMutation = useMutation({
    mutationFn: logoutApi,
    onSettled: () => {
      clearSession()
      try {
        localStorage.removeItem('aeris-auth')
      } catch {
        // ignore
      }
      queryClient.clear()
      navigate('/login', { replace: true })
    },
  })

  return {
    user: meQuery.data ?? user,
    token,
    isAuthenticated,
    isLoadingUser: meQuery.isLoading,
    login: loginMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    logout: () => logoutMutation.mutate(),
    isLoggingOut: logoutMutation.isPending,
  }
}
