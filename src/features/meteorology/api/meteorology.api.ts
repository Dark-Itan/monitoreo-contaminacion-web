import { apiClient } from '@/api/client'
import { ENDPOINTS } from '@/api/endpoints'
import type { MeteoCreate, MeteoResponse } from '@/api/types'

export interface ListMeteoParams {
  station_id?: string
  from?: string
  to?: string
}

export async function listMeteo(params?: ListMeteoParams): Promise<MeteoResponse[]> {
  const { data } = await apiClient.get<MeteoResponse[]>(ENDPOINTS.meteorology.list, {
    params: {
      station_id: params?.station_id || undefined,
      from: params?.from || undefined,
      to: params?.to || undefined,
    },
  })
  return data
}

export async function createMeteo(payload: MeteoCreate): Promise<MeteoResponse> {
  const { data } = await apiClient.post<MeteoResponse>(ENDPOINTS.meteorology.create, payload)
  return data
}
