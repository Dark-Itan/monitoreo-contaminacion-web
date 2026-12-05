import { useQuery } from '@tanstack/react-query'
import { getComparison, getSeries, type SeriesParams } from '../api/analytics.api'
import type { Pollutant } from '@/lib/constants'

export function useSeries(params: SeriesParams | null) {
  return useQuery({
    queryKey: ['analytics', 'series', params],
    queryFn: () => getSeries(params!),
    enabled: Boolean(params?.pollutant),
    staleTime: 60_000,
  })
}

export function useComparison(params: { pollutant: Pollutant; date1: string; date2: string } | null) {
  return useQuery({
    queryKey: ['analytics', 'compare', params],
    queryFn: () => getComparison(params!),
    enabled: Boolean(params?.pollutant && params?.date1 && params?.date2),
    staleTime: 60_000,
  })
}
