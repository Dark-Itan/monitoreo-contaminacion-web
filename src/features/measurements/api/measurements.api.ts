import { apiClient } from '@/api/client'
import { ENDPOINTS } from '@/api/endpoints'
import type { ImportResult, MeasurementCreate, MeasurementPage, MeasurementResponse } from '@/api/types'
import type { Pollutant } from '@/lib/constants'

export interface ListMeasurementsParams {
  station_id?: string
  pollutant?: Pollutant
  from?: string
  to?: string
  page?: number
  size?: number
}

export async function listMeasurements(params?: ListMeasurementsParams): Promise<MeasurementPage> {
  const { data } = await apiClient.get<MeasurementPage>(ENDPOINTS.measurements.list, {
    params: {
      station_id: params?.station_id || undefined,
      pollutant: params?.pollutant || undefined,
      from: params?.from || undefined,
      to: params?.to || undefined,
      page: params?.page ?? 1,
      size: params?.size ?? 20,
    },
  })
  return data
}

export async function createMeasurement(payload: MeasurementCreate): Promise<MeasurementResponse> {
  const { data } = await apiClient.post<MeasurementResponse>(ENDPOINTS.measurements.create, payload)
  return data
}

export async function importMeasurements(file: File): Promise<ImportResult> {
  const form = new FormData()
  form.append('file', file)
  const { data } = await apiClient.post<ImportResult>(ENDPOINTS.measurements.import, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function deleteMeasurement(measurementId: string): Promise<void> {
  await apiClient.delete(ENDPOINTS.measurements.byId(measurementId))
}
