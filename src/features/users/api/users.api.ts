import { apiClient } from '@/api/client'
import { ENDPOINTS } from '@/api/endpoints'
import type {
  RegisterRequest,
  RegisterResponse,
  UserResponse,
  UserUpdateRequest,
} from '@/api/types'

export async function listUsers(): Promise<UserResponse[]> {
  const { data } = await apiClient.get<UserResponse[]>(ENDPOINTS.auth.users)
  return data
}

export async function createUser(payload: RegisterRequest): Promise<RegisterResponse> {
  const { data } = await apiClient.post<RegisterResponse>(ENDPOINTS.auth.register, payload)
  return data
}

export async function updateUser(
  userId: string,
  payload: UserUpdateRequest,
): Promise<UserResponse> {
  const { data } = await apiClient.patch<UserResponse>(
    ENDPOINTS.auth.userById(userId),
    payload,
  )
  return data
}
