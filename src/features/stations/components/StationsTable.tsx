import { Pencil, Power, Trash2, MapPin, RadioTower, History, FileDown } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableEmptyRow,
} from '@/components/ui/table'
import type { StationResponse } from '@/api/types'
import { formatDate } from '@/lib/format'

interface StationsTableProps {
  stations: StationResponse[]
  isLoading: boolean
  onEdit: (station: StationResponse) => void
  onToggle: (station: StationResponse) => void
  onDelete: (station: StationResponse) => void
  onHistory?: (station: StationResponse) => void
  onReport?: (station: StationResponse) => void
  togglingId?: string | null
}

export function StationsTable({
  stations,
  isLoading,
  onEdit,
  onToggle,
  onDelete,
  onHistory,
  onReport,
  togglingId,
}: StationsTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <div className="rounded-lg border border-border overflow-hidden">
          <div className="p-4 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-8 w-24" />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Estación</TableHead>
          <TableHead>Ubicación</TableHead>
          <TableHead>Elevación</TableHead>
          <TableHead>Estado</TableHead>
          <TableHead>Creada</TableHead>
          <TableHead className="text-right">Acciones</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {stations.length === 0 ? (
          <TableEmptyRow
            colSpan={6}
            icon={<RadioTower className="h-8 w-8" />}
            message="No hay estaciones para mostrar."
          />
        ) : (
          stations.map((station) => (
            <TableRow key={station.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <RadioTower className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-fg truncate">{station.name}</p>
                    <p className="text-xs text-fg-muted font-mono">{station.code}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-start gap-1.5 text-fg-muted">
                  <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                  <span className="text-xs tabular-nums">
                    {station.lat.toFixed(5)}, {station.lon.toFixed(5)}
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <span className="tabular-nums text-fg-muted">{station.elevation_m} m</span>
              </TableCell>
              <TableCell>
                {station.is_active ? (
                  <Badge variant="success">
                    <span className="h-1.5 w-1.5 rounded-full bg-success" />
                    Activa
                  </Badge>
                ) : (
                  <Badge variant="default">
                    <span className="h-1.5 w-1.5 rounded-full bg-fg-subtle" />
                    Inactiva
                  </Badge>
                )}
              </TableCell>
              <TableCell className="text-fg-muted text-xs whitespace-nowrap">
                {formatDate(station.created_at)}
              </TableCell>
              <TableCell>
                <div className="flex items-center justify-end gap-1">
                  <Button variant="ghost" size="icon-sm" onClick={() => onHistory?.(station)} aria-label="Ver historial" title="Ver historial" className="text-fg-muted hover:text-primary">
                    <History className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon-sm" onClick={() => onReport?.(station)} aria-label="Descargar reporte" title="Descargar reporte" className="text-fg-muted hover:text-primary">
                    <FileDown className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onToggle(station)}
                    aria-label={station.is_active ? 'Desactivar estación' : 'Activar estación'}
                    title={station.is_active ? 'Desactivar' : 'Activar'}
                    loading={togglingId === station.id}
                    className={station.is_active ? 'text-fg-muted hover:text-warning' : 'text-fg-muted hover:text-success'}
                  >
                    <Power className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onEdit(station)}
                    aria-label="Editar estación"
                    title="Editar"
                    className="text-fg-muted hover:text-primary"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onDelete(station)}
                    aria-label="Eliminar estación"
                    title="Eliminar"
                    className="text-fg-muted hover:text-danger"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  )
}
