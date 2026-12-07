import { apiClient } from '@/api/client'
import { ENDPOINTS } from '@/api/endpoints'

export interface ElevationBounds {
  min_lat: number
  max_lat: number
  min_lon: number
  max_lon: number
}

export interface ElevationResponse {
  bounds: ElevationBounds
  resolution: number
  grid: number[][] // [row=south..north][col=west..east] elevation meters
  source: string
}

export interface ElevationParams {
  min_lat: number
  max_lat: number
  min_lon: number
  max_lon: number
  resolution?: number
}

export async function getElevation(params: ElevationParams): Promise<ElevationResponse> {
  const { data } = await apiClient.get<ElevationResponse>(ENDPOINTS.geo.elevation, { params })
  return data
}
