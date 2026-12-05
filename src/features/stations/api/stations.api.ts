import { apiClient } from '@/api/client'
import { ENDPOINTS } from '@/api/endpoints'
import type {
  StationCreate,
  StationResponse,
  StationToggleResponse,
  StationUpdate,
} from '@/api/types'

export interface ListStationsParams {
  is_active?: boolean
  zone_id?: string
}

export async function listStations(params?: ListStationsParams): Promise<StationResponse[]> {
  const { data } = await apiClient.get<StationResponse[]>(ENDPOINTS.stations.list, {
    params: {
      is_active: params?.is_active,
      zone_id: params?.zone_id || undefined,
    },
  })
  return data
}

export async function getStation(stationId: string): Promise<StationResponse> {
  const { data } = await apiClient.get<StationResponse>(ENDPOINTS.stations.byId(stationId))
  return data
}

export async function createStation(payload: StationCreate): Promise<StationResponse> {
  const { data } = await apiClient.post<StationResponse>(ENDPOINTS.stations.create, payload)
  return data
}

export async function updateStation(
  stationId: string,
  payload: StationUpdate,
): Promise<StationResponse> {
  const { data } = await apiClient.put<StationResponse>(ENDPOINTS.stations.byId(stationId), payload)
  return data
}

export async function deleteStation(stationId: string): Promise<void> {
  await apiClient.delete(ENDPOINTS.stations.byId(stationId))
}

export async function toggleStation(stationId: string): Promise<StationToggleResponse> {
  const { data } = await apiClient.patch<StationToggleResponse>(ENDPOINTS.stations.toggle(stationId))
  return data
}
