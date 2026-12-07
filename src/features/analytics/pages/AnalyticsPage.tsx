import { useMemo, useState } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, Cell, ComposedChart,
} from 'recharts'
import { Download, RefreshCw, TrendingUp, GitCompareArrows, ThermometerSun } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/shared/EmptyState'
import { useStations } from '@/features/stations/hooks/useStations'
import { POLLUTANTS, POLLUTANT_LABELS, GRANULARITIES, GRANULARITY_LABELS, type Pollutant, type Granularity } from '@/lib/constants'
import { formatDate, formatNumber } from '@/lib/format'
import { toast } from 'sonner'
import { getApiErrorMessage } from '@/api/client'
import { useComparison, useSeries } from '../hooks/useAnalytics'
import { downloadReportPdf } from '../api/analytics.api'
import { listMeteo } from '@/features/meteorology/api/meteorology.api'
import { listMeasurements } from '@/features/measurements/api/measurements.api'

function today() { return new Date().toISOString().slice(0, 10) }
function daysAgo(n: number) { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10) }

const COMPARE_COLORS = ['#22D3EE', '#34D399', '#FBBF24', '#F472B6', '#A78BFA']

export function AnalyticsPage() {
  const { data: stations = [] } = useStations()

  // Series filters
  const [pollutant, setPollutant] = useState<Pollutant>('PM25')
  const [stationId, setStationId] = useState('')
  const [granularity, setGranularity] = useState<Granularity>('day')
  const [from, setFrom] = useState(`${daysAgo(30)}T00:00`)
  const [to, setTo] = useState(`${today()}T23:59`)
  const [downloading, setDownloading] = useState(false)

  // Compare filters
  const [cPollutant, setCPollutant] = useState<Pollutant>('PM25')
  const [date1, setDate1] = useState(daysAgo(7))
  const [date2, setDate2] = useState(today())

  const seriesParams = useMemo(() => ({
    pollutant,
    station_id: stationId || undefined,
    from: from ? new Date(from).toISOString() : undefined,
    to: to ? new Date(to).toISOString() : undefined,
    granularity,
  }), [pollutant, stationId, from, to, granularity])

  const { data: series, isLoading: seriesLoading, isError: seriesError, refetch: refetchSeries, isFetching } = useSeries(seriesParams)
  const { data: comparison, isLoading: compLoading, isError: compError, refetch: refetchComp, isFetching: compFetching } = useComparison({ pollutant: cPollutant, date1, date2 })

  const seriesData = (series?.points ?? []).map((p) => ({
    ...p,
    label: formatDate(p.timestamp),
  }))

  const compareData = comparison ? [
    { name: 'Promedio', fecha1: comparison.date1.avg ?? 0, fecha2: comparison.date2.avg ?? 0 },
    { name: 'Mínimo',   fecha1: comparison.date1.min ?? 0, fecha2: comparison.date2.min ?? 0 },
    { name: 'Máximo',   fecha1: comparison.date1.max ?? 0, fecha2: comparison.date2.max ?? 0 },
  ] : []

  // Correlación meteorológica (RF-05.7): temperatura vs PM2.5
  const corrQuery = useQuery({
    queryKey: ['analytics', 'correlation', from, to, stationId],
    queryFn: async () => {
      const fromIso = from ? new Date(from).toISOString() : undefined
      const toIso = to ? new Date(to).toISOString() : undefined
      const [meteo, meas] = await Promise.all([
        listMeteo({ station_id: stationId || undefined, from: fromIso, to: toIso }),
        listMeasurements({ station_id: stationId || undefined, pollutant: 'PM25', from: fromIso, to: toIso, page: 1, size: 100 }),
      ])
      const byDay: Record<string, { day: string; tempSum: number; tempN: number; pmSum: number; pmN: number }> = {}
      for (const m of meteo ?? []) {
        const anyM = m as any
        const day = String(anyM.recorded_at ?? anyM.measured_at ?? '').slice(0, 10)
        if (!day) continue
        byDay[day] ??= { day, tempSum: 0, tempN: 0, pmSum: 0, pmN: 0 }
        if (typeof anyM.temperature_c === 'number') { byDay[day].tempSum += anyM.temperature_c; byDay[day].tempN += 1 }
      }
      for (const m of meas.items ?? []) {
        const day = String(m.measured_at).slice(0, 10)
        byDay[day] ??= { day, tempSum: 0, tempN: 0, pmSum: 0, pmN: 0 }
        byDay[day].pmSum += Number(m.value); byDay[day].pmN += 1
      }
      return Object.values(byDay)
        .filter((d) => d.tempN > 0 || d.pmN > 0)
        .sort((a, b) => a.day.localeCompare(b.day))
        .map((d) => ({
          day: d.day,
          temperatura: d.tempN ? Number((d.tempSum / d.tempN).toFixed(2)) : null,
          pm25: d.pmN ? Number((d.pmSum / d.pmN).toFixed(2)) : null,
        }))
    },
  })

  const handleDownloadReport = async () => {
    try {
      setDownloading(true)
      const blob = await downloadReportPdf({
        pollutant,
        from: from ? new Date(from).toISOString() : undefined,
        to: to ? new Date(to).toISOString() : undefined,
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `reporte-${pollutant}-${today()}.pdf`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
      toast.success('Reporte PDF descargado.')
    } catch (e) {
      toast.error(getApiErrorMessage(e))
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary mb-1">Inteligencia ambiental</p>
          <h2 className="text-2xl font-semibold tracking-tight text-fg">Analítica</h2>
          <p className="mt-1 text-sm text-fg-muted">Series temporales, comparaciones y reportes por contaminante.</p>
        </div>
        <Button variant="secondary" onClick={handleDownloadReport} loading={downloading} leftIcon={<Download className="h-4 w-4" />}>
          Descargar reporte PDF
        </Button>
      </div>

      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5 text-primary" />Serie temporal</CardTitle>
              <CardDescription>Evolución agregada del contaminante seleccionado.</CardDescription>
            </div>
            <Button variant="ghost" onClick={() => refetchSeries()} leftIcon={<RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />}>Actualizar</Button>
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
            <Select label="Contaminante" value={pollutant} onChange={(e) => setPollutant(e.target.value as Pollutant)} options={POLLUTANTS.map((p) => ({ value: p, label: POLLUTANT_LABELS[p] }))} />
            <Select label="Estación" value={stationId} onChange={(e) => setStationId(e.target.value)} placeholder="Todas" options={stations.map((s) => ({ value: s.id, label: `${s.name} (${s.code})` }))} />
            <Select label="Granularidad" value={granularity} onChange={(e) => setGranularity(e.target.value as Granularity)} options={GRANULARITIES.map((g) => ({ value: g, label: GRANULARITY_LABELS[g] }))} />
            <Input label="Desde" type="datetime-local" value={from} onChange={(e) => setFrom(e.target.value)} />
            <Input label="Hasta" type="datetime-local" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
        </CardHeader>
        <CardContent>
          {(seriesLoading || isFetching) ? (
            <Skeleton className="h-[360px] w-full" />
          ) : seriesError ? (
            <EmptyState icon={TrendingUp} title="No se pudo cargar la serie" description="Verifica la conexión o los filtros seleccionados." action={<Button variant="secondary" onClick={() => refetchSeries()}>Reintentar</Button>} />
          ) : seriesData.length === 0 ? (
            <EmptyState icon={TrendingUp} title="Sin datos para la serie" description="No hay mediciones para los filtros seleccionados." />
          ) : (
            <div className="h-[360px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={seriesData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="currentColor" />
                  <YAxis tick={{ fontSize: 12 }} stroke="currentColor" />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="avg" name="Promedio" stroke="#22D3EE" strokeWidth={2.5} dot={false} />
                  <Line type="monotone" dataKey="min" name="Mínimo" stroke="#34D399" strokeWidth={1.5} dot={false} strokeDasharray="4 4" />
                  <Line type="monotone" dataKey="max" name="Máximo" stroke="#FBBF24" strokeWidth={1.5} dot={false} strokeDasharray="4 4" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2"><GitCompareArrows className="h-5 w-5 text-primary" />Comparación entre fechas</CardTitle>
              <CardDescription>Compara estadísticas de dos fechas para un contaminante.</CardDescription>
            </div>
            <Button variant="ghost" onClick={() => refetchComp()} leftIcon={<RefreshCw className={`h-4 w-4 ${compFetching ? 'animate-spin' : ''}`} />}>Actualizar</Button>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <Select label="Contaminante" value={cPollutant} onChange={(e) => setCPollutant(e.target.value as Pollutant)} options={POLLUTANTS.map((p) => ({ value: p, label: POLLUTANT_LABELS[p] }))} />
            <Input label="Fecha 1" type="date" value={date1} onChange={(e) => setDate1(e.target.value)} />
            <Input label="Fecha 2" type="date" value={date2} onChange={(e) => setDate2(e.target.value)} />
          </div>
        </CardHeader>
        <CardContent>
          {(compLoading || compFetching) ? (
            <Skeleton className="h-[320px] w-full" />
          ) : compError ? (
            <EmptyState icon={GitCompareArrows} title="No se pudo cargar la comparación" description="Verifica las fechas seleccionadas." action={<Button variant="secondary" onClick={() => refetchComp()}>Reintentar</Button>} />
          ) : !comparison ? (
            <EmptyState icon={GitCompareArrows} title="Sin comparación" description="Selecciona fechas para comparar." />
          ) : (
            <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
              <div className="h-[320px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={compareData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="fecha1" name={comparison.date1.date} radius={[6, 6, 0, 0]}>
                      {compareData.map((_, idx) => <Cell key={idx} fill={COMPARE_COLORS[idx % COMPARE_COLORS.length]} />)}
                    </Bar>
                    <Bar dataKey="fecha2" name={comparison.date2.date} radius={[6, 6, 0, 0]}>
                      {compareData.map((_, idx) => <Cell key={idx} fill={COMPARE_COLORS[(idx + 2) % COMPARE_COLORS.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-3">
                <div className="rounded-xl border border-border bg-surface-2/40 p-4">
                  <p className="text-sm font-medium text-fg mb-3">Delta (fecha 2 - fecha 1)</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-fg-muted">Promedio</span><span className="font-medium tabular-nums text-fg">{comparison.delta.avg === null ? '?' : formatNumber(comparison.delta.avg)}</span></div>
                    <div className="flex justify-between"><span className="text-fg-muted">Mínimo</span><span className="font-medium tabular-nums text-fg">{comparison.delta.min === null ? '?' : formatNumber(comparison.delta.min)}</span></div>
                    <div className="flex justify-between"><span className="text-fg-muted">Máximo</span><span className="font-medium tabular-nums text-fg">{comparison.delta.max === null ? '?' : formatNumber(comparison.delta.max)}</span></div>
                    <div className="flex justify-between"><span className="text-fg-muted">Conteo</span><span className="font-medium tabular-nums text-fg">{comparison.delta.count}</span></div>
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-surface-2/40 p-4 text-sm">
                  <p className="font-medium text-fg mb-2">Resumen</p>
                  <p className="text-fg-muted">Fecha 1 ({comparison.date1.date}): {comparison.date1.count} mediciones, promedio {comparison.date1.avg === null ? '?' : formatNumber(comparison.date1.avg)}.</p>
                  <p className="text-fg-muted mt-1">Fecha 2 ({comparison.date2.date}): {comparison.date2.count} mediciones, promedio {comparison.date2.avg === null ? '?' : formatNumber(comparison.date2.avg)}.</p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2"><ThermometerSun className="h-5 w-5 text-amber-400" />Correlación meteorológica (RF-05.7)</CardTitle>
            <CardDescription>Temperatura (°C) vs PM2.5 (µg/m³) por día. Usa los filtros de estación/rango de la serie temporal.</CardDescription>
          </div>
          <Button variant="ghost" onClick={() => corrQuery.refetch()} leftIcon={<RefreshCw className={`h-4 w-4 ${corrQuery.isFetching ? 'animate-spin' : ''}`} />}>Actualizar</Button>
        </CardHeader>
        <CardContent>
          {(corrQuery.isLoading || corrQuery.isFetching) ? (
            <Skeleton className="h-[340px] w-full" />
          ) : corrQuery.isError ? (
            <EmptyState icon={ThermometerSun} title="No se pudo cargar la correlación" description="Verifica la conexión o el rango seleccionado." action={<Button variant="secondary" onClick={() => corrQuery.refetch()}>Reintentar</Button>} />
          ) : (corrQuery.data?.length ?? 0) === 0 ? (
            <EmptyState icon={ThermometerSun} title="Sin datos para correlación" description="No hay meteorología y/o mediciones PM2.5 en el rango seleccionado." />
          ) : (
            <div className="h-[340px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={corrQuery.data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 12 }} label={{ value: 'PM2.5 (µg/m³)', angle: -90, position: 'insideLeft', style: { fontSize: 11 } }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} label={{ value: 'Temp (°C)', angle: 90, position: 'insideRight', style: { fontSize: 11 } }} />
                  <Tooltip />
                  <Legend />
                  <Bar yAxisId="left" dataKey="pm25" name="PM2.5 (µg/m³)" fill="#22D3EE" radius={[4,4,0,0]} />
                  <Line yAxisId="right" type="monotone" dataKey="temperatura" name="Temperatura (°C)" stroke="#F59E0B" strokeWidth={2.5} dot={{ r: 3 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
