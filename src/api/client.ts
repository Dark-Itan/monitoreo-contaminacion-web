import axios, { AxiosError } from 'axios'
import { env } from '@/lib/env'
import { useAuthStore } from '@/store/auth.store'
import type { HTTPValidationError } from './types'

export const apiClient = axios.create({
  baseURL: env.apiUrl,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 20000,
})

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<HTTPValidationError | { detail?: string }>) => {
    if (error.response?.status === 401) {
      const { token, clearSession } = useAuthStore.getState()
      const isOnLogin = window.location.pathname === '/login'
      // Si había sesión (token) o estamos en una ruta protegida, limpiamos y redirigimos.
      // Si el 401 vino del propio login (sin token previo), dejamos que la UI muestre el error.
      if (token && !isOnLogin) {
        clearSession()
        window.location.replace('/login')
      } else if (token && isOnLogin) {
        clearSession()
      }
    }
    return Promise.reject(error)
  },
)

export function getApiErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    return 'Ocurrió un error inesperado.'
  }

  const data = error.response?.data as HTTPValidationError | { detail?: string } | undefined
  const detail = data?.detail

  if (typeof detail === 'string') return detail

  if (Array.isArray(detail) && detail.length > 0) {
    // FastAPI validation errors: [{ loc, msg, type }]
    const first = detail[0] as { msg?: string; loc?: (string | number)[] }
    if (first?.msg) {
      const loc = Array.isArray(first.loc) ? first.loc.filter((p) => p !== 'body') : []
      const field = loc.length > 0 ? String(loc[loc.length - 1]) : null
      return field ? `${field}: ${first.msg}` : first.msg
    }
  }

  if (error.response?.status === 401) return 'Credenciales inválidas o sesión expirada.'
  if (error.response?.status === 403) return 'No tienes permisos para realizar esta acción.'
  if (error.response?.status === 404) return 'Recurso no encontrado.'
  if (error.response?.status && error.response.status >= 500) {
    return 'Error del servidor. Intenta nuevamente.'
  }
  if (error.code === 'ECONNABORTED') return 'La solicitud tardó demasiado. Intenta nuevamente.'
  if (error.message === 'Network Error') return 'No se pudo conectar con el servidor.'
  return 'Ocurrió un error al procesar la solicitud.'
}
