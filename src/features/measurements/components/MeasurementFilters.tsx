import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import type { StationResponse } from '@/api/types'
import { POLLUTANTS, POLLUTANT_LABELS, type Pollutant } from '@/lib/constants'

export interface MeasurementFilterValues {
  station_id: string
  pollutant: '' | Pollutant
  from: string
  to: string
}

interface Props {
  value: MeasurementFilterValues
  onChange: (next: MeasurementFilterValues) => void
  onReset: () => void
  stations: StationResponse[]
}

export function MeasurementFilters({ value, onChange, onReset, stations }: Props) {
  const hasFilters = value.station_id || value.pollutant || value.from || value.to
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
      <Select
        label="Estación"
        value={value.station_id}
        onChange={(e) => onChange({ ...value, station_id: e.target.value })}
        placeholder="Todas"
        options={stations.map((s) => ({ value: s.id, label: `${s.name} (${s.code})` }))}
      />
      <Select
        label="Contaminante"
        value={value.pollutant}
        onChange={(e) => onChange({ ...value, pollutant: e.target.value as MeasurementFilterValues['pollutant'] })}
        placeholder="Todos"
        options={POLLUTANTS.map((p) => ({ value: p, label: POLLUTANT_LABELS[p] }))}
      />
      <Input label="Desde" type="datetime-local" value={value.from} onChange={(e) => onChange({ ...value, from: e.target.value })} />
      <Input label="Hasta" type="datetime-local" value={value.to} onChange={(e) => onChange({ ...value, to: e.target.value })} />
      <div className="flex items-end">
        {hasFilters && (
          <Button variant="ghost" onClick={onReset} leftIcon={<X className="h-4 w-4" />} fullWidth>
            Limpiar filtros
          </Button>
        )}
      </div>
    </div>
  )
}
