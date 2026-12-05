import { Trash2, Gauge } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableEmptyRow } from '@/components/ui/table'
import type { MeasurementResponse, StationResponse } from '@/api/types'
import { POLLUTANT_LABELS } from '@/lib/constants'
import { formatDateTime, formatNumber } from '@/lib/format'

interface Props {
  items: MeasurementResponse[]
  stations: StationResponse[]
  isLoading: boolean
  onDelete: (m: MeasurementResponse) => void
  deletingId?: string | null
}

export function MeasurementsTable({ items, stations, isLoading, onDelete, deletingId }: Props) {
  const stationName = (id: string) => stations.find((s) => s.id === id)?.name ?? id.slice(0, 8)

  if (isLoading) {
    return (
      <div className="space-y-3 p-1">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex gap-4 items-center">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-28 ml-auto" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Estación</TableHead>
          <TableHead>Contaminante</TableHead>
          <TableHead>Valor</TableHead>
          <TableHead>Medido en</TableHead>
          <TableHead>Registrado</TableHead>
          <TableHead className="text-right">Acciones</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.length === 0 ? (
          <TableEmptyRow colSpan={6} icon={<Gauge className="h-8 w-8" />} message="No hay mediciones para mostrar." />
        ) : (
          items.map((m) => (
            <TableRow key={m.id}>
              <TableCell className="font-medium text-fg">{stationName(m.station_id)}</TableCell>
              <TableCell>
                <Badge variant="primary">{POLLUTANT_LABELS[m.pollutant]}</Badge>
              </TableCell>
              <TableCell>
                <span className="tabular-nums font-medium text-fg">{formatNumber(m.value)}</span>{' '}
                <span className="text-fg-muted text-xs">{m.unit}</span>
              </TableCell>
              <TableCell className="text-fg-muted text-xs whitespace-nowrap">{formatDateTime(m.measured_at)}</TableCell>
              <TableCell className="text-fg-muted text-xs whitespace-nowrap">{formatDateTime(m.created_at)}</TableCell>
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Eliminar medición"
                  title="Eliminar"
                  className="text-fg-muted hover:text-danger"
                  loading={deletingId === m.id}
                  onClick={() => onDelete(m)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  )
}
