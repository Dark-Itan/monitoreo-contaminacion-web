import { apiClient } from '@/api/client'
import { ENDPOINTS } from '@/api/endpoints'

export interface GeoPoint {
  id: string
  name: string
  lat: number
  lon: number
  elevation_m: number
  created_at: string
}

export interface GeoPolygon {
  id: string
  name: string
  coordinates: number[][] // [lon,lat]
  created_at: string
}

export async function listGeoPoints(): Promise<GeoPoint[]> {
  const { data } = await apiClient.get<GeoPoint[]>(ENDPOINTS.geo.points)
  return data
}

export async function createGeoPoint(payload: { name: string; lat: number; lon: number; elevation_m: number }): Promise<GeoPoint> {
  const { data } = await apiClient.post<GeoPoint>(ENDPOINTS.geo.points, payload)
  return data
}

export async function updateGeoPoint(id: string, payload: Partial<{ name: string; lat: number; lon: number; elevation_m: number }>): Promise<GeoPoint> {
  const { data } = await apiClient.put<GeoPoint>(ENDPOINTS.geo.pointById(id), payload)
  return data
}

export async function deleteGeoPoint(id: string): Promise<void> {
  await apiClient.delete(ENDPOINTS.geo.pointById(id))
}

export async function listGeoPolygons(): Promise<GeoPolygon[]> {
  const { data } = await apiClient.get<GeoPolygon[]>(ENDPOINTS.geo.polygons)
  return data
}

export async function createGeoPolygon(payload: { name: string; coordinates: number[][] }): Promise<GeoPolygon> {
  const { data } = await apiClient.post<GeoPolygon>(ENDPOINTS.geo.polygons, payload)
  return data
}


export async function deleteGeoPolygon(id: string): Promise<void> {
  await apiClient.delete(`${ENDPOINTS.geo.polygons}/${id}`)
}
