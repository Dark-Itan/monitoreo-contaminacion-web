import type { components } from '@/api/schema'

export type Pollutant = components['schemas']['Pollutant']
export type Unit = components['schemas']['Unit']
export type Role = components['schemas']['Role']
export type Granularity = components['schemas']['Granularity']

export const POLLUTANTS: Pollutant[] = ['PM25', 'PM10', 'NO2', 'SO2', 'CO', 'O3']

export const POLLUTANT_LABELS: Record<Pollutant, string> = {
  PM25: 'PM₂.₅',
  PM10: 'PM₁₀',
  NO2: 'NO₂',
  SO2: 'SO₂',
  CO: 'CO',
  O3: 'O₃',
}

export const UNITS: Unit[] = ['µg/m³', 'ppm']

export const ROLES: Role[] = ['admin', 'tecnico', 'analista', 'consulta']

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrador',
  tecnico: 'Técnico',
  analista: 'Analista',
  consulta: 'Consulta',
}

export const GRANULARITIES: Granularity[] = ['day', 'week', 'month']

export const GRANULARITY_LABELS: Record<Granularity, string> = {
  day: 'Día',
  week: 'Semana',
  month: 'Mes',
}
