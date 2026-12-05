import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { getApiErrorMessage } from '@/api/client'
import type { MeteoCreate } from '@/api/types'
import { createMeteo, listMeteo, type ListMeteoParams } from '../api/meteorology.api'

export const meteoKeys = {
  all: ['meteorology'] as const,
  list: (params?: ListMeteoParams) => ['meteorology', 'list', params ?? {}] as const,
}

export function useMeteo(params?: ListMeteoParams) {
  return useQuery({ queryKey: meteoKeys.list(params), queryFn: () => listMeteo(params) })
}

export function useCreateMeteo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: MeteoCreate) => createMeteo(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: meteoKeys.all })
      toast.success('Registro meteorológico creado.')
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}
