import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'

export interface StationFilterValues {
  search: string
  is_active: '' | 'true' | 'false'
}

interface StationFiltersProps {
  value: StationFilterValues
  onChange: (next: StationFilterValues) => void
  onReset: () => void
}

export function StationFilters({ value, onChange, onReset }: StationFiltersProps) {
  const hasFilters = value.search !== '' || value.is_active !== ''

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="flex-1 min-w-0">
        <Input
          label="Buscar"
          placeholder="Buscar por nombre o código..."
          value={value.search}
          onChange={(e) => onChange({ ...value, search: e.target.value })}
          leftIcon={<Search className="h-4 w-4" />}
        />
      </div>
      <div className="w-full sm:w-52">
        <Select
          label="Estado"
          value={value.is_active}
          onChange={(e) =>
            onChange({ ...value, is_active: e.target.value as StationFilterValues['is_active'] })
          }
          options={[
            { value: 'true', label: 'Activas' },
            { value: 'false', label: 'Inactivas' },
          ]}
          placeholder="Todas"
        />
      </div>
      {hasFilters && (
        <Button variant="ghost" onClick={onReset} leftIcon={<X className="h-4 w-4" />} className="sm:mb-[1px]">
          Limpiar
        </Button>
      )}
    </div>
  )
}
