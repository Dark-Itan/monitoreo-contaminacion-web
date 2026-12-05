import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { getApiErrorMessage } from '@/api/client'
import type { StationCreate, StationUpdate } from '@/api/types'
import {
  createStation,
  deleteStation,
  listStations,
  toggleStation,
  updateStation,
  type ListStationsParams,
} from '../api/stations.api'

export const stationKeys = {
  all: ['stations'] as const,
  list: (params?: ListStationsParams) => ['stations', 'list', params ?? {}] as const,
  detail: (id: string) => ['stations', 'detail', id] as const,
}

export function useStations(params?: ListStationsParams) {
  return useQuery({
    queryKey: stationKeys.list(params),
    queryFn: () => listStations(params),
  })
}

export function useCreateStation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: StationCreate) => createStation(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: stationKeys.all })
      toast.success('Estación creada correctamente.')
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}

export function useUpdateStation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: StationUpdate }) =>
      updateStation(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: stationKeys.all })
      toast.success('Estación actualizada correctamente.')
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}

export function useDeleteStation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteStation(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: stationKeys.all })
      toast.success('Estación eliminada.')
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}

export function useToggleStation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => toggleStation(id),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: stationKeys.all })
      toast.success(data.is_active ? 'Estación activada.' : 'Estación desactivada.')
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}
