import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { getApiErrorMessage } from '@/api/client'
import type { MeasurementCreate } from '@/api/types'
import { createMeasurement, deleteMeasurement, importMeasurements, listMeasurements, type ListMeasurementsParams } from '../api/measurements.api'

export const measurementKeys = {
  all: ['measurements'] as const,
  list: (params?: ListMeasurementsParams) => ['measurements', 'list', params ?? {}] as const,
}

export function useMeasurements(params?: ListMeasurementsParams) {
  return useQuery({
    queryKey: measurementKeys.list(params),
    queryFn: () => listMeasurements(params),
    placeholderData: (prev) => prev,
  })
}

export function useCreateMeasurement() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: MeasurementCreate) => createMeasurement(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: measurementKeys.all })
      toast.success('Medición registrada correctamente.')
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}

export function useImportMeasurements() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (file: File) => importMeasurements(file),
    onSuccess: (result) => {
      qc.invalidateQueries({ queryKey: measurementKeys.all })
      toast.success(`Importación completada: ${result.inserted} insertada(s), ${result.errors.length} con error.`)
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}

export function useDeleteMeasurement() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteMeasurement(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: measurementKeys.all })
      toast.success('Medición eliminada.')
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
}
