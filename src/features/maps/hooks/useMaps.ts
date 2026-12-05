import { useQuery } from '@tanstack/react-query'
import { getCriticalZones, getHeatmap, type HeatmapParams } from '../api/maps.api'
import type { Pollutant } from '@/lib/constants'

export function useHeatmap(params: HeatmapParams | null) {
  return useQuery({
    queryKey: ['maps', 'heatmap', params],
    queryFn: () => getHeatmap(params!),
    enabled: Boolean(params?.pollutant && params?.date),
    staleTime: 60_000,
  })
}

export function useCriticalZones(params: { pollutant: Pollutant; date: string; threshold?: number } | null) {
  return useQuery({
    queryKey: ['maps', 'critical-zones', params],
    queryFn: () => getCriticalZones(params!),
    enabled: Boolean(params?.pollutant && params?.date),
    staleTime: 60_000,
  })
}
