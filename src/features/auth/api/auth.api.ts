import { apiClient } from '@/api/client'
import { ENDPOINTS } from '@/api/endpoints'
import type { LoginRequest, LoginResponse, LogoutResponse, UserResponse } from '@/api/types'

export async function login(payload: LoginRequest): Promise<LoginResponse> {
  const { data } = await apiClient.post<LoginResponse>(ENDPOINTS.auth.login, payload)
  return data
}

export async function getMe(): Promise<UserResponse> {
  const { data } = await apiClient.get<UserResponse>(ENDPOINTS.auth.me)
  return data
}

export async function logout(): Promise<LogoutResponse> {
  const { data } = await apiClient.post<LogoutResponse>(ENDPOINTS.auth.logout)
  return data
}
