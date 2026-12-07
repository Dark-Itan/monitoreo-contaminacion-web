import { useMemo } from 'react'
import {
  Activity,
  ArrowUpRight,
  CloudSun,
  Gauge,
  Map as MapIcon,
  RadioTower,
  Wind,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Map as MapGL, Marker } from 'react-map-gl/maplibre'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/shared/EmptyState'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useAuthStore } from '@/store/auth.store'
import { useUiStore } from '@/store/ui.store'
import { listStations } from '@/features/stations/api/stations.api'
import { listMeasurements } from '@/features/measurements/api/measurements.api'
import { listMeteo } from '@/features/meteorology/api/meteorology.api'
import { getSeries } from '@/features/analytics/api/analytics.api'
import { getCriticalZones } from '@/features/maps/api/maps.api'
import { POLLUTANT_LABELS } from '@/lib/constants'
import { formatDate, formatDateTime, formatNumber } from '@/lib/format'

function isoStartOfToday(): string {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d.toISOString()
}

function isoEndOfToday(): string {
  const d = new Date()
  d.setHours(23, 59, 59, 999)
  return d.toISOString()
}

function isoDaysAgo(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() - days)
  d.setHours(0, 0, 0, 0)
  return d.toISOString()
}

function todayYmd(): string {
  return new Date().toISOString().slice(0, 10)
}

export function DashboardPage() {
  const user = useAuthStore((s) => s.user)
  const theme = useUiStore((s) => s.theme)
  const firstName = user?.full_name?.split(' ').filter(Boolean)[0] ?? 'Usuario'

  const todayStart = useMemo(() => isoStartOfToday(), [])
  const todayEnd = useMemo(() => isoEndOfToday(), [])
  const trendFrom = useMemo(() => isoDaysAgo(14), [])
  const trendTo = useMemo(() => new Date().toISOString(), [])
  const today = useMemo(() => todayYmd(), [])

  const stationsQuery = useQuery({
    queryKey: ['dashboard', 'stations-active'],
    queryFn: () => listStations({ is_active: true }),
  })

  const measurementsTodayQuery = useQuery({
    queryKey: ['dashboard', 'measurements-today', todayStart],
    queryFn: () =>
      listMeasurements({ from: todayStart, to: todayEnd, page: 1, size: 1 }),
  })

  const recentMeasurementsQuery = useQuery({
    queryKey: ['dashboard', 'measurements-recent'],
    queryFn: () => listMeasurements({ page: 1, size: 5 }),
  })

  const criticalZonesQuery = useQuery({
    queryKey: ['dashboard', 'critical-zones', today],
    queryFn: () =>
      getCriticalZones({ pollutant: 'PM25', date: today, threshold: 55 }),
  })

  const meteoQuery = useQuery({
    queryKey: ['dashboard', 'meteo-latest'],
    queryFn: () => listMeteo({ from: isoDaysAgo(7) }),
  })

  const trendQuery = useQuery({
    queryKey: ['dashboard', 'trend', trendFrom],
    queryFn: () =>
      getSeries({
        pollutant: 'PM25',
        granularity: 'day',
        from: trendFrom,
        to: trendTo,
      }),
  })

  const stationNameById = useMemo(() => {
    const map = new Map<string, string>()
    for (const s of stationsQuery.data ?? []) map.set(s.id, s.name)
    return map
  }, [stationsQuery.data])

  const stationsActive = stationsQuery.data?.length
  const measurementsToday = measurementsTodayQuery.data?.total
  const criticalZones = criticalZonesQuery.data?.zones?.length
  const latestMeteo = useMemo(() => {
    const items = meteoQuery.data ?? []
    return [...items].sort(
      (a, b) =>
        new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime(),
    )[0]
  }, [meteoQuery.data])

  const trendData = useMemo(() => {
    const points = trendQuery.data?.points ?? []
    return points.map((p) => ({
      label: formatDate(p.timestamp).slice(0, 6),
      avg: Number(p.avg),
      max: Number(p.max),
    }))
  }, [trendQuery.data])

  const recentItems = recentMeasurementsQuery.data?.items ?? []
  const activeStations = stationsQuery.data ?? []

  const rankingQuery = useQuery({
    queryKey: ['dashboard', 'ranking-pm25', trendFrom],
    queryFn: () => listMeasurements({ pollutant: 'PM25', from: trendFrom, page: 1, size: 100 }),
  })

  const stationRanking = useMemo(() => {
    const items = rankingQuery.data?.items ?? []
    const byStation = new Map<string, { stationId: string; name: string; sum: number; count: number; max: number }>()
    for (const m of items) {
      const key = m.station_id
      const name = stationNameById.get(m.station_id) ?? `${m.station_id.slice(0, 8)}…`
      const cur = byStation.get(key) ?? { stationId: key, name, sum: 0, count: 0, max: -Infinity }
      const v = Number(m.value)
      cur.sum += v
      cur.count += 1
      cur.max = Math.max(cur.max, v)
      cur.name = name
      byStation.set(key, cur)
    }
    return Array.from(byStation.values())
      .map((r) => ({ ...r, avg: r.sum / r.count }))
      .sort((a, b) => b.avg - a.avg)
      .slice(0, 3)
  }, [rankingQuery.data, stationNameById])

  const miniMapStyle =
    theme === 'dark'
      ? 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json'
      : 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json'

  const miniView = useMemo(() => {
    if (activeStations.length === 0) {
      return { longitude: -93.1156, latitude: 16.7538, zoom: 11.5 }
    }
    const lats = activeStations.map((s) => s.lat)
    const lons = activeStations.map((s) => s.lon)
    return {
      longitude: (Math.min(...lons) + Math.max(...lons)) / 2,
      latitude: (Math.min(...lats) + Math.max(...lats)) / 2,
      zoom: activeStations.length === 1 ? 13 : 11.2,
    }
  }, [activeStations])

  const kpis = [
    {
      label: 'Estaciones activas',
      icon: RadioTower,
      value: stationsActive,
      loading: stationsQuery.isLoading,
      hint: 'Estaciones en operación',
      color: 'text-cyan-500',
      bg: 'bg-cyan-500/10',
    },
    {
      label: 'Mediciones hoy',
      icon: Gauge,
      value: measurementsToday,
      loading: measurementsTodayQuery.isLoading,
      hint: 'Registros ingresados hoy',
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10',
    },
    {
      label: 'Zonas críticas',
      icon: Activity,
      value: criticalZones,
      loading: criticalZonesQuery.isLoading,
      hint: `PM2.5 sobre umbral (${today})`,
      color: 'text-amber-500',
      bg: 'bg-amber-500/10',
    },
    {
      label: 'Condición climática',
      icon: CloudSun,
      value:
        latestMeteo?.temperature_c != null
          ? `${formatNumber(Number(latestMeteo.temperature_c), 1)} °C`
          : undefined,
      loading: meteoQuery.isLoading,
      hint: latestMeteo
        ? `Viento ${formatNumber(Number(latestMeteo.wind_speed_ms), 1)} m/s`
        : 'Sin registro reciente',
      color: 'text-sky-500',
      bg: 'bg-sky-500/10',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-card">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_90%_20%,rgba(6,182,212,0.16),transparent_60%),radial-gradient(ellipse_40%_50%_at_70%_80%,rgba(16,185,129,0.10),transparent_60%)]" />
        <div className="absolute right-6 top-1/2 -translate-y-1/2 hidden md:flex h-28 w-28 items-center justify-center rounded-full bg-primary/5 border border-primary/10">
          <Wind className="h-14 w-14 text-primary/40" />
        </div>
        <div className="relative">
          <Badge variant="primary" className="mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Plataforma activa
          </Badge>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-fg">
            Hola, {firstName}
          </h2>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-fg-muted leading-relaxed">
            Este es tu panel de monitoreo de calidad del aire. Aquí verás el estado de las estaciones,
            las mediciones recientes y las zonas que requieren atención.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <Card key={kpi.label} className="relative overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-3 min-w-0">
                    <p className="text-sm font-medium text-fg-muted">{kpi.label}</p>
                    <div className="flex items-end gap-2">
                      {kpi.loading ? (
                        <Skeleton className="h-9 w-20" />
                      ) : (
                        <span className="text-3xl font-semibold tracking-tight text-fg tabular-nums">
                          {kpi.value ?? '—'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-fg-subtle">{kpi.hint}</p>
                  </div>
                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${kpi.bg} ${kpi.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex-row items-start justify-between space-y-0 gap-4">
            <div className="space-y-1.5">
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Tendencia de contaminación
              </CardTitle>
              <CardDescription>
                Promedio y máximo diario de {POLLUTANT_LABELS.PM25} en los últimos 14 días.
              </CardDescription>
            </div>
            <Badge variant="outline">PM2.5</Badge>
          </CardHeader>
          <CardContent>
            {trendQuery.isLoading ? (
              <div className="h-64 flex items-center justify-center">
                <Skeleton className="h-full w-full" />
              </div>
            ) : trendData.length === 0 ? (
              <EmptyState
                icon={Activity}
                title="Sin datos de tendencia"
                description="No hay mediciones recientes para graficar."
                className="py-8"
              />
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                    <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" />
                    <Tooltip
                      contentStyle={{
                        background: 'rgba(15,23,42,0.92)',
                        border: '1px solid rgba(148,163,184,0.2)',
                        borderRadius: 10,
                        color: '#e2e8f0',
                      }}
                    />
                    <Line type="monotone" dataKey="avg" name="Promedio" stroke="#22d3ee" strokeWidth={2.5} dot={false} />
                    <Line type="monotone" dataKey="max" name="Máximo" stroke="#f59e0b" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapIcon className="h-5 w-5 text-primary" />
              Vista rápida del mapa
            </CardTitle>
            <CardDescription>Estaciones activas y acceso al mapa de calor.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative rounded-xl border border-border bg-surface-2 overflow-hidden h-48 mb-4">
              <MapGL
                key="dashboard-mini-map"
                initialViewState={miniView}
                mapStyle={miniMapStyle}
                interactive={false}
                attributionControl={false}
                reuseMaps={false}
                style={{ width: '100%', height: '100%' }}
              >
                {activeStations.map((station) => (
                  <Marker
                    key={station.id}
                    longitude={station.lon}
                    latitude={station.lat}
                    anchor="center"
                  >
                    <span
                      title={station.name}
                      className="block h-3 w-3 rounded-full bg-cyan-400 border-2 border-white shadow-[0_0_0_3px_rgba(34,211,238,0.25)]"
                    />
                  </Marker>
                ))}
              </MapGL>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/25 to-transparent" />
              <div className="pointer-events-none absolute left-2 bottom-2 rounded-md bg-surface/85 backdrop-blur px-2 py-1 text-[10px] text-fg-muted border border-border">
                {activeStations.length} estación{activeStations.length === 1 ? '' : 'es'} activa{activeStations.length === 1 ? '' : 's'}
              </div>
            </div>
            <Link
              to="/mapa"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary-hover transition-colors"
            >
              Ir al mapa
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex-row items-start justify-between space-y-0 gap-4">
          <div className="space-y-1.5">
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-amber-500" />
              Ranking de estaciones (más contaminadas)
            </CardTitle>
            <CardDescription>Top 3 estaciones por promedio de PM2.5 en los últimos 14 días.</CardDescription>
          </div>
          <Badge variant="outline">PM2.5</Badge>
        </CardHeader>
        <CardContent>
          {rankingQuery.isLoading ? (
            <div className="space-y-2">{Array.from({length:3}).map((_,i)=><Skeleton key={i} className="h-10 w-full" />)}</div>
          ) : stationRanking.length === 0 ? (
            <EmptyState icon={RadioTower} title="Sin datos para ranking" description="No hay mediciones recientes de PM2.5." className="py-6" />
          ) : (
            <div className="space-y-3">
              {stationRanking.map((r, idx) => (
                <div key={r.stationId} className="flex items-center gap-3 rounded-lg border border-border bg-surface-2 px-3 py-2">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${idx===0?'bg-red-500/15 text-red-400':idx===1?'bg-amber-500/15 text-amber-400':'bg-cyan-500/15 text-cyan-400'}`}>#{idx+1}</div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-fg truncate">{r.name}</p>
                    <p className="text-xs text-fg-muted">Máx: {formatNumber(r.max, 1)} µg/m³ · {r.count} mediciones</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold tabular-nums text-fg">{formatNumber(r.avg, 1)}</p>
                    <p className="text-[11px] text-fg-muted">prom. µg/m³</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-start justify-between space-y-0 gap-4">
          <div className="space-y-1.5">
            <CardTitle>Actividad reciente</CardTitle>
            <CardDescription>Últimas mediciones registradas en el sistema.</CardDescription>
          </div>
          <Badge variant="outline">{recentItems.length} registros</Badge>
        </CardHeader>
        <CardContent>
          {recentMeasurementsQuery.isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : recentItems.length === 0 ? (
            <EmptyState
              icon={Gauge}
              title="Aún no hay mediciones"
              description="Cuando se registren mediciones, verás aquí un resumen de la actividad más reciente."
              className="py-10"
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Estación</TableHead>
                  <TableHead>Contaminante</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentItems.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell className="text-fg-muted">
                      {formatDateTime(m.measured_at)}
                    </TableCell>
                    <TableCell className="font-medium">
                      {stationNameById.get(m.station_id) ?? `${m.station_id.slice(0, 8)}…`}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{m.pollutant}</Badge>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatNumber(Number(m.value), 2)}{' '}
                      <span className="text-fg-muted text-xs">{m.unit}</span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
