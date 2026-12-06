/**
 * Rutas derivadas del contrato OpenAPI (../openapi.json).
 * No inventar rutas: cualquier cambio debe reflejarse desde el contrato.
 */
export const ENDPOINTS = {
  health: '/health',
  auth: {
    login: '/api/v1/auth/login',
    register: '/api/v1/auth/register',
    users: '/api/v1/auth/users',
    userById: (userId: string) => `/api/v1/auth/users/${userId}`,
    me: '/api/v1/auth/me',
    logout: '/api/v1/auth/logout',
  },
  geo: {
    points: '/api/v1/geo/points',
    pointById: (pointId: string) => `/api/v1/geo/points/${pointId}`,
    polygons: '/api/v1/geo/polygons',
    import: '/api/v1/geo/import',
    elevation: '/api/v1/geo/elevation',
  },
  stations: {
    list: '/api/v1/stations',
    create: '/api/v1/stations',
    byId: (stationId: string) => `/api/v1/stations/${stationId}`,
    toggle: (stationId: string) => `/api/v1/stations/${stationId}/toggle`,
  },
  measurements: {
    list: '/api/v1/measurements',
    create: '/api/v1/measurements',
    byId: (measurementId: string) => `/api/v1/measurements/${measurementId}`,
    import: '/api/v1/measurements/import',
  },
  meteorology: {
    list: '/api/v1/meteorology',
    create: '/api/v1/meteorology',
  },
  maps: {
    heatmap: '/api/v1/maps/heatmap',
    criticalZones: '/api/v1/maps/critical-zones',
    export: '/api/v1/maps/export',
  },
  analytics: {
    series: '/api/v1/analytics/series',
    compare: '/api/v1/analytics/compare',
    report: '/api/v1/analytics/report',
  },
} as const
