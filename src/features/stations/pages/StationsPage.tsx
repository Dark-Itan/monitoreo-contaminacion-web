import { useMemo, useState } from 'react'
import { Plus, RadioTower, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Modal } from '@/components/ui/modal'
import { listMeasurements } from '@/features/measurements/api/measurements.api'
import { apiClient } from '@/api/client'
import { formatDateTime, formatNumber } from '@/lib/format'
import { toast } from 'sonner'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { EmptyState } from '@/components/shared/EmptyState'
import type { StationResponse } from '@/api/types'
import { StationFilters, type StationFilterValues } from '../components/StationFilters'
import { StationsTable } from '../components/StationsTable'
import { StationFormModal } from '../components/StationFormModal'
import { useDeleteStation, useStations, useToggleStation } from '../hooks/useStations'

const defaultFilters: StationFilterValues = { search: '', is_active: '' }

export function StationsPage() {
  const [filters, setFilters] = useState<StationFilterValues>(defaultFilters)
  const [formOpen, setFormOpen] = useState(false)
  const [editingStation, setEditingStation] = useState<StationResponse | null>(null)
  const [stationToDelete, setStationToDelete] = useState<StationResponse | null>(null)
  const [historyStation, setHistoryStation] = useState<StationResponse | null>(null)
  const [historyItems, setHistoryItems] = useState<any[]>([])
  const [historyLoading, setHistoryLoading] = useState(false)

  const apiParams = useMemo(
    () => ({
      is_active: filters.is_active === '' ? undefined : filters.is_active === 'true',
    }),
    [filters.is_active],
  )

  const { data: stations = [], isLoading, isError, refetch, isFetching } = useStations(apiParams)
  const toggleMutation = useToggleStation()
  const deleteMutation = useDeleteStation()

  const filteredStations = useMemo(() => {
    const q = filters.search.trim().toLowerCase()
    if (!q) return stations
    return stations.filter((s) => {
      return (
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
      )
    })
  }, [stations, filters.search])

  const openCreate = () => {
    setEditingStation(null)
    setFormOpen(true)
  }

  const openEdit = (station: StationResponse) => {
    setEditingStation(station)
    setFormOpen(true)
  }

  const handleToggle = (station: StationResponse) => {
    toggleMutation.mutate(station.id)
  }

  const handleDeleteConfirm = async () => {
    if (!stationToDelete) return
    await deleteMutation.mutateAsync(stationToDelete.id)
    setStationToDelete(null)
  }

  const activeCount = stations.filter((s) => s.is_active).length

  const handleHistory = async (station: StationResponse) => {
    setHistoryStation(station)
    setHistoryLoading(true)
    try {
      const res = await listMeasurements({ station_id: station.id, page: 1, size: 20 })
      setHistoryItems(res.items ?? [])
    } catch {
      setHistoryItems([])
      toast.error('No se pudo cargar el historial.')
    } finally {
      setHistoryLoading(false)
    }
  }

  const handleReport = async (station: StationResponse) => {
    try {
      const { data } = await apiClient.get(`/api/v1/stations/${station.id}/report`, { params: { format: 'pdf' }, responseType: 'blob' })
      const url = URL.createObjectURL(data as Blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `reporte-${station.code}.pdf`
      document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url)
      toast.success('Reporte descargado.')
    } catch {
      toast.error('No se pudo generar el reporte.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary mb-1">Gestión de red</p>
          <h2 className="text-2xl font-semibold tracking-tight text-fg">Estaciones de monitoreo</h2>
          <p className="mt-1 text-sm text-fg-muted">
            Administra las estaciones, su ubicación y estado operativo.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => refetch()}
            leftIcon={<RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />}
          >
            Actualizar
          </Button>
          <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
            Nueva estación
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-fg-muted">Total</p>
            <p className="mt-2 text-2xl font-semibold text-fg tabular-nums">{stations.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-fg-muted">Activas</p>
            <p className="mt-2 text-2xl font-semibold text-success tabular-nums">{activeCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-fg-muted">Inactivas</p>
            <p className="mt-2 text-2xl font-semibold text-fg-muted tabular-nums">
              {stations.length - activeCount}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Listado de estaciones</CardTitle>
              <CardDescription>
                {filteredStations.length} estación{filteredStations.length === 1 ? '' : 'es'}
                {filters.search || filters.is_active !== '' ? ' (filtradas)' : ''}
              </CardDescription>
            </div>
          </div>
          <StationFilters
            value={filters}
            onChange={setFilters}
            onReset={() => setFilters(defaultFilters)}
          />
        </CardHeader>
        <CardContent>
          {isError ? (
            <EmptyState
              icon={RadioTower}
              title="No se pudieron cargar las estaciones"
              description="Ocurrió un error al consultar la API. Verifica la conexión e inténtalo de nuevo."
              action={
                <Button variant="secondary" onClick={() => refetch()}>
                  Reintentar
                </Button>
              }
            />
          ) : (
            <StationsTable
              stations={filteredStations}
              isLoading={isLoading || isFetching}
              onEdit={openEdit}
              onToggle={handleToggle}
              onDelete={setStationToDelete}
              onHistory={handleHistory}
              onReport={handleReport}
              togglingId={toggleMutation.isPending ? (toggleMutation.variables as string) : null}
            />
          )}
        </CardContent>
      </Card>

      <StationFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditingStation(null)
        }}
        station={editingStation}
      />

      <Modal
        open={Boolean(stationToDelete)}
        onClose={() => setStationToDelete(null)}
        title="Eliminar estación"
        description="Esta acción no se puede deshacer."
        size="sm"
      >
        <div className="space-y-5">
          <p className="text-sm text-fg-muted">
            ¿Seguro que deseas eliminar la estación{' '}
            <span className="font-medium text-fg">{stationToDelete?.name}</span> ({stationToDelete?.code})?
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setStationToDelete(null)}>
              Cancelar
            </Button>
            <Button variant="danger" loading={deleteMutation.isPending} onClick={handleDeleteConfirm}>
              Eliminar
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={Boolean(historyStation)} onClose={() => setHistoryStation(null)} title={historyStation ? `Historial - ${historyStation.name}` : 'Historial'} description="Últimas 20 mediciones de la estación." size="lg">
        {historyLoading ? <p className="text-sm text-fg-muted">Cargando...</p> : historyItems.length === 0 ? <p className="text-sm text-fg-muted">Sin mediciones para esta estación.</p> : (
          <Table>
            <TableHeader><TableRow><TableHead>Fecha</TableHead><TableHead>Contaminante</TableHead><TableHead className="text-right">Valor</TableHead></TableRow></TableHeader>
            <TableBody>
              {historyItems.map((m:any) => (
                <TableRow key={m.id}>
                  <TableCell className="text-fg-muted">{formatDateTime(m.measured_at)}</TableCell>
                  <TableCell>{m.pollutant}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatNumber(Number(m.value),2)} <span className="text-xs text-fg-muted">{m.unit}</span></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Modal>
    </div>
  )
}
