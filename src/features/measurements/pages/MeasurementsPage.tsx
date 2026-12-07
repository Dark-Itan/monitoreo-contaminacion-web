import { useMemo, useState } from 'react'
import { Plus, Upload, Gauge, RefreshCw, ChevronLeft, ChevronRight, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Modal } from '@/components/ui/modal'
import { Select } from '@/components/ui/select'
import { EmptyState } from '@/components/shared/EmptyState'
import type { MeasurementResponse } from '@/api/types'
import { formatDateTime } from '@/lib/format'
import { useStations } from '@/features/stations/hooks/useStations'
import { MeasurementFilters, type MeasurementFilterValues } from '../components/MeasurementFilters'
import { MeasurementsTable } from '../components/MeasurementsTable'
import { MeasurementFormModal } from '../components/MeasurementFormModal'
import { MeasurementImportModal } from '../components/MeasurementImportModal'
import { useDeleteMeasurement, useMeasurements } from '../hooks/useMeasurements'
import * as XLSX from 'xlsx'

const defaultFilters: MeasurementFilterValues = { station_id: '', pollutant: '', from: '', to: '' }

export function MeasurementsPage() {
  const [filters, setFilters] = useState<MeasurementFilterValues>(defaultFilters)
  const [page, setPage] = useState(1)
  const [size, setSize] = useState(20)
  const [formOpen, setFormOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [toDelete, setToDelete] = useState<MeasurementResponse | null>(null)

  const { data: stations = [] } = useStations()

  const params = useMemo(
    () => ({
      station_id: filters.station_id || undefined,
      pollutant: filters.pollutant || undefined,
      from: filters.from ? new Date(filters.from).toISOString() : undefined,
      to: filters.to ? new Date(filters.to).toISOString() : undefined,
      page,
      size,
    }),
    [filters, page, size],
  )

  const { data, isLoading, isError, refetch, isFetching } = useMeasurements(params)

  const handleExportExcel = () => {
    const stationName = (id: string) => stations.find((st) => st.id === id)?.name ?? id.slice(0, 8)
    const rows = (data?.items ?? []).map((m) => ({
      Fecha: formatDateTime(m.measured_at),
      Estacion: stationName(m.station_id),
      Contaminante: m.pollutant,
      Valor: Number(m.value),
      Unidad: m.unit,
    }))
    const ws = XLSX.utils.json_to_sheet(rows)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Mediciones')
    XLSX.writeFile(wb, `mediciones-${new Date().toISOString().slice(0,10)}.xlsx`)
  }

  const deleteMutation = useDeleteMeasurement()

  const items = data?.items ?? []
  const total = data?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / size))

  const handleFilterChange = (next: MeasurementFilterValues) => {
    setFilters(next)
    setPage(1)
  }

  const handleDelete = async () => {
    if (!toDelete) return
    await deleteMutation.mutateAsync(toDelete.id)
    setToDelete(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary mb-1">Registro ambiental</p>
          <h2 className="text-2xl font-semibold tracking-tight text-fg">Mediciones</h2>
          <p className="mt-1 text-sm text-fg-muted">Consulta, registra e importa mediciones de contaminantes.</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="secondary" onClick={() => refetch()} leftIcon={<RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />}>Actualizar</Button>
          <Button variant="secondary" onClick={handleExportExcel} leftIcon={<Download className="h-4 w-4" />}>Exportar a Excel</Button>
          <Button variant="secondary" onClick={() => setImportOpen(true)} leftIcon={<Upload className="h-4 w-4" />}>Importar CSV</Button>
          <Button onClick={() => setFormOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>Nueva medición</Button>
        </div>
      </div>

      <Card>
        <CardHeader className="space-y-4">
          <div>
            <CardTitle>Listado de mediciones</CardTitle>
            <CardDescription>{total} registro{total === 1 ? '' : 's'} en total</CardDescription>
          </div>
          <MeasurementFilters
            value={filters}
            onChange={handleFilterChange}
            onReset={() => { setFilters(defaultFilters); setPage(1) }}
            stations={stations}
          />
        </CardHeader>
        <CardContent className="space-y-4">
          {isError ? (
            <EmptyState
              icon={Gauge}
              title="No se pudieron cargar las mediciones"
              description="Ocurrió un error al consultar la API."
              action={<Button variant="secondary" onClick={() => refetch()}>Reintentar</Button>}
            />
          ) : (
            <>
              <MeasurementsTable
                items={items}
                stations={stations}
                isLoading={isLoading || isFetching}
                onDelete={setToDelete}
                deletingId={deleteMutation.isPending ? (deleteMutation.variables as string) : null}
              />

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-2">
                <div className="flex items-center gap-2 text-sm text-fg-muted">
                  <span>Filas por página</span>
                  <div className="w-24">
                    <Select
                      value={String(size)}
                      onChange={(e) => { setSize(Number(e.target.value)); setPage(1) }}
                      options={[{ value: '10', label: '10' }, { value: '20', label: '20' }, { value: '50', label: '50' }, { value: '100', label: '100' }]}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-fg-muted tabular-nums">Página {page} de {totalPages}</span>
                  <div className="flex items-center gap-1">
                    <Button variant="outline" size="icon-sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} aria-label="Página anterior">
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="icon-sm" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages} aria-label="Página siguiente">
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <MeasurementFormModal open={formOpen} onClose={() => setFormOpen(false)} stations={stations} />
      <MeasurementImportModal open={importOpen} onClose={() => setImportOpen(false)} />

      <Modal open={Boolean(toDelete)} onClose={() => setToDelete(null)} title="Eliminar medición" description="Esta acción no se puede deshacer." size="sm">
        <div className="space-y-5">
          <p className="text-sm text-fg-muted">¿Seguro que deseas eliminar esta medición?</p>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setToDelete(null)}>Cancelar</Button>
            <Button variant="danger" loading={deleteMutation.isPending} onClick={handleDelete}>Eliminar</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
