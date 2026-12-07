import { useMemo, useState } from 'react'
import { Plus, RefreshCw, CloudSun, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableEmptyRow } from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/shared/EmptyState'
import { useStations } from '@/features/stations/hooks/useStations'
import { formatDateTime, formatNumber } from '@/lib/format'
import { MeteoFormModal } from '../components/MeteoFormModal'
import { useMeteo } from '../hooks/useMeteorology'

export function MeteorologyPage() {
  const [stationId, setStationId] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [open, setOpen] = useState(false)
  const { data: stations = [] } = useStations()

  const params = useMemo(() => ({
    station_id: stationId || undefined,
    from: from ? new Date(from).toISOString() : undefined,
    to: to ? new Date(to).toISOString() : undefined,
  }), [stationId, from, to])

  const { data: items = [], isLoading, isError, refetch, isFetching } = useMeteo(params)
  const stationName = (id: string) => stations.find((s) => s.id === id)?.name ?? id.slice(0, 8)
  const hasFilters = stationId || from || to

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary mb-1">Condiciones ambientales</p>
          <h2 className="text-2xl font-semibold tracking-tight text-fg">Meteorología</h2>
          <p className="mt-1 text-sm text-fg-muted">Registra y consulta variables meteorológicas por estación.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => refetch()} leftIcon={<RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />}>Actualizar</Button>
          <Button onClick={() => setOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>Nuevo registro</Button>
        </div>
      </div>

      <Card>
        <CardHeader className="space-y-4">
          <div>
            <CardTitle>Registros meteorológicos</CardTitle>
            <CardDescription>{items.length} registro{items.length === 1 ? '' : 's'}</CardDescription>
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <Select label="Estación" value={stationId} onChange={(e) => setStationId(e.target.value)} placeholder="Todas" options={stations.map((s) => ({ value: s.id, label: `${s.name} (${s.code})` }))} />
            <Input label="Desde" type="datetime-local" value={from} onChange={(e) => setFrom(e.target.value)} />
            <Input label="Hasta" type="datetime-local" value={to} onChange={(e) => setTo(e.target.value)} />
            <div className="flex items-end">
              {hasFilters && <Button variant="ghost" fullWidth leftIcon={<X className="h-4 w-4" />} onClick={() => { setStationId(''); setFrom(''); setTo('') }}>Limpiar filtros</Button>}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isError ? (
            <EmptyState icon={CloudSun} title="No se pudieron cargar los registros" description="Ocurrió un error al consultar la API." action={<Button variant="secondary" onClick={() => refetch()}>Reintentar</Button>} />
          ) : (isLoading || isFetching) ? (
            <div className="space-y-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Estación</TableHead>
                  <TableHead>Temperatura</TableHead>
                  <TableHead>Viento</TableHead>
                  <TableHead>Dirección</TableHead>
                  <TableHead>Registrado en</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.length === 0 ? (
                  <TableEmptyRow colSpan={5} icon={<CloudSun className="h-8 w-8" />} message="No hay registros meteorológicos." />
                ) : (
                  items.map((m) => (
                    <TableRow key={m.id}>
                      <TableCell className="font-medium">{stationName(m.station_id)}</TableCell>
                      <TableCell className="tabular-nums">{formatNumber(m.temperature_c, 1)} °C</TableCell>
                      <TableCell className="tabular-nums">{formatNumber(m.wind_speed_ms, 1)} m/s</TableCell>
                      <TableCell className="tabular-nums">{formatNumber(m.wind_direction_deg, 0)}°</TableCell>
                      <TableCell className="text-fg-muted text-xs whitespace-nowrap">{formatDateTime(m.recorded_at)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <MeteoFormModal open={open} onClose={() => setOpen(false)} stations={stations} />
    </div>
  )
}
