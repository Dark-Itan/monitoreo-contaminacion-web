import type { components } from './schema'

export type Schemas = components['schemas']

// Auth
export type LoginRequest = Schemas['LoginRequest']
export type LoginResponse = Schemas['LoginResponse']
export type RegisterRequest = Schemas['RegisterRequest']
export type RegisterResponse = Schemas['RegisterResponse']
export type UserResponse = Schemas['UserResponse']
export type UserUpdateRequest = Schemas['UserUpdateRequest']
export type LogoutResponse = Schemas['LogoutResponse']

// Stations
export type StationCreate = Schemas['StationCreate']
export type StationUpdate = Schemas['StationUpdate']
export type StationResponse = Schemas['StationResponse']
export type StationToggleResponse = Schemas['StationToggleResponse']

// Measurements
export type MeasurementCreate = Schemas['MeasurementCreate']
export type MeasurementUpdate = Schemas['MeasurementUpdate']
export type MeasurementResponse = Schemas['MeasurementResponse']
export type MeasurementPage = Schemas['MeasurementPage']

// Meteorology
export type MeteoCreate = Schemas['MeteoCreate']
export type MeteoResponse = Schemas['MeteoResponse']

// Geo
export type GeoPointCreate = Schemas['GeoPointCreate']
export type GeoPointUpdate = Schemas['GeoPointUpdate']
export type GeoPointResponse = Schemas['GeoPointResponse']
export type GeoPolygonCreate = Schemas['GeoPolygonCreate']
export type GeoPolygonResponse = Schemas['GeoPolygonResponse']
export type ElevationGridResponse = Schemas['ElevationGridResponse']

// Maps / Analytics
export type HeatmapResponse = Schemas['HeatmapResponse']
export type CriticalZonesResponse = Schemas['CriticalZonesResponse']
export type SeriesResponse = Schemas['SeriesResponse']
export type ComparisonResponse = Schemas['ComparisonResponse']

// Common
export type HealthResponse = Schemas['HealthResponse']
export type ImportResult = Schemas['ImportResult']
export type HTTPValidationError = Schemas['HTTPValidationError']

export type ApiErrorDetail = Schemas['ValidationError']
