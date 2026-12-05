import axios, { AxiosError } from 'axios'
import { env } from '@/lib/env'
import { useAuthStore } from '@/store/auth.store'
import type { HTTPValidationError } from './types'

async function normalizeBlobErrorData(data: unknown): Promise<unknown> {
  if (typeof Blob !== 'undefined' && data instanceof Blob) {
    try {
      const text = await data.text()
      return JSON.parse(text)
    } catch {
      return data
    }
  }
  return data
}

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
  async (error: AxiosError<HTTPValidationError | { detail?: string; code?: string }>) => {
    if (error.response?.data) {
      error.response.data = (await normalizeBlobErrorData(error.response.data)) as any
    }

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

export function getApiErrorCode(error: unknown): string | undefined {
  if (!axios.isAxiosError(error)) return undefined
  const data = error.response?.data as any
  const code =
    (data && typeof data === 'object' && typeof data.code === 'string' ? data.code : undefined) ||
    (data && typeof data === 'object' && data.detail && typeof data.detail === 'object' && typeof data.detail.code === 'string'
      ? data.detail.code
      : undefined)
  return code
}

export function getApiErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    return 'Ocurrió un error inesperado.'
  }

  const data = error.response?.data as
    | HTTPValidationError
    | { detail?: string | { code?: string; message?: string }; code?: string; message?: string }
    | undefined

  const code = getApiErrorCode(error)

  if (code === 'PDF_RENDERER_UNAVAILABLE') {
    return 'El generador de PDF no está disponible en este entorno local. En producción funcionará correctamente.'
  }

  if (code === 'UNSUPPORTED_INTERPOLATION_METHOD') {
    return 'El método Kriging estará disponible próximamente. Por ahora use IDW.'
  }

  if (code === 'NO_MEASUREMENTS_FOUND') {
    return 'No hay mediciones para la fecha seleccionada.'
  }

  const detail = data && typeof data === 'object' && 'detail' in data ? (data as { detail?: unknown }).detail : undefined

  if (typeof detail === 'string') return detail

  if (detail && typeof detail === 'object' && !Array.isArray(detail)) {
    const detailObj = detail as { message?: string; code?: string }
    if (detailObj.code === 'PDF_RENDERER_UNAVAILABLE') {
      return 'El generador de PDF no está disponible en este entorno local. En producción funcionará correctamente.'
    }
    if (typeof detailObj.message === 'string' && detailObj.message) return detailObj.message
  }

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
