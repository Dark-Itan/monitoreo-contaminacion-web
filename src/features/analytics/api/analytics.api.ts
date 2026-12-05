import { apiClient } from '@/api/client'
import { ENDPOINTS } from '@/api/endpoints'
import type { ComparisonResponse, SeriesResponse } from '@/api/types'
import type { Granularity, Pollutant } from '@/lib/constants'

export interface SeriesParams {
  pollutant: Pollutant
  station_id?: string
  from?: string
  to?: string
  granularity?: Granularity
}

export async function getSeries(params: SeriesParams): Promise<SeriesResponse> {
  const { data } = await apiClient.get<SeriesResponse>(ENDPOINTS.analytics.series, { params })
  return data
}

export async function getComparison(params: { pollutant: Pollutant; date1: string; date2: string }): Promise<ComparisonResponse> {
  const { data } = await apiClient.get<ComparisonResponse>(ENDPOINTS.analytics.compare, { params })
  return data
}

export async function downloadReportPdf(params: { pollutant: Pollutant; from?: string; to?: string }): Promise<Blob> {
  const { data } = await apiClient.get(ENDPOINTS.analytics.report, {
    params: { ...params, format: 'pdf' },
    responseType: 'blob',
  })
  return data as Blob
}
