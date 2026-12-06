import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { getApiErrorMessage } from '@/api/client'
import type { RegisterRequest, UserUpdateRequest } from '@/api/types'
import { ROLE_LABELS } from '@/lib/constants'
import { createUser, listUsers, updateUser } from '../api/users.api'

export const userKeys = {
  all: ['users'] as const,
  list: () => ['users', 'list'] as const,
}

export function useUsers() {
  return useQuery({
    queryKey: userKeys.list(),
    queryFn: listUsers,
  })
}

export function useCreateUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: RegisterRequest) => createUser(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: userKeys.all })
      toast.success('Usuario creado correctamente.')
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}

export function useUpdateUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UserUpdateRequest }) =>
      updateUser(id, payload),
    onSuccess: (user, variables) => {
      qc.invalidateQueries({ queryKey: userKeys.all })
      if (variables.payload.role !== undefined) {
        toast.success(`Rol actualizado a ${ROLE_LABELS[user.role]}.`)
      } else if (variables.payload.is_active !== undefined) {
        toast.success(user.is_active ? 'Usuario activado.' : 'Usuario desactivado.')
      } else {
        toast.success('Usuario actualizado.')
      }
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}
