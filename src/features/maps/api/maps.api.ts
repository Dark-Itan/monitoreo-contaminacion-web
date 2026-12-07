import { apiClient } from '@/api/client'
import { ENDPOINTS } from '@/api/endpoints'
import type { CriticalZonesResponse, HeatmapResponse } from '@/api/types'
import type { Pollutant } from '@/lib/constants'

export type InterpolationMethod = 'IDW' | 'KRIGING'

export interface HeatmapParams {
  pollutant: Pollutant
  date: string // YYYY-MM-DD
  method?: InterpolationMethod
  resolution?: number
  hour?: number
}

export async function getHeatmap(params: HeatmapParams): Promise<HeatmapResponse> {
  const { data } = await apiClient.get<HeatmapResponse>(ENDPOINTS.maps.heatmap, { params })
  return data
}

export async function getCriticalZones(params: { pollutant: Pollutant; date: string; threshold?: number }): Promise<CriticalZonesResponse> {
  const { data } = await apiClient.get<CriticalZonesResponse>(ENDPOINTS.maps.criticalZones, { params })
  return data
}

export interface HeatmapExportPayload extends HeatmapParams {
  image_base64: string
}

export async function downloadHeatmapPdf(payload: HeatmapExportPayload): Promise<Blob> {
  const { data } = await apiClient.post(ENDPOINTS.maps.export, payload, {
    responseType: 'blob',
  })
  return data as Blob
}
