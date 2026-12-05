import { useEffect } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Modal } from '@/components/ui/modal'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import type { StationResponse } from '@/api/types'
import { meteoCreateSchema, type MeteoCreateFormValues } from '../schemas/meteo.schema'
import { useCreateMeteo } from '../hooks/useMeteorology'

interface Props { open: boolean; onClose: () => void; stations: StationResponse[] }

function toLocalDatetimeInputValue(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function MeteoFormModal({ open, onClose, stations }: Props) {
  const mutation = useCreateMeteo()
  const form = useForm<MeteoCreateFormValues>({
    resolver: zodResolver(meteoCreateSchema) as Resolver<MeteoCreateFormValues>,
    defaultValues: { station_id: '', temperature_c: 20, wind_speed_ms: 0, wind_direction_deg: 0, recorded_at: toLocalDatetimeInputValue(new Date()) },
  })

  useEffect(() => {
    if (open) form.reset({ station_id: stations[0]?.id ?? '', temperature_c: 20, wind_speed_ms: 0, wind_direction_deg: 0, recorded_at: toLocalDatetimeInputValue(new Date()) })
  }, [open, stations, form])

  const onSubmit = form.handleSubmit(async (values) => {
    await mutation.mutateAsync({ ...values, recorded_at: new Date(values.recorded_at).toISOString() })
    onClose()
  })

  return (
    <Modal open={open} onClose={onClose} title="Nuevo registro meteorológico" description="Registra condiciones meteorológicas para una estación." size="lg">
      <form onSubmit={onSubmit} className="space-y-4">
        <Select label="Estación" required placeholder="Selecciona una estación" options={stations.map((s) => ({ value: s.id, label: `${s.name} (${s.code})` }))} error={form.formState.errors.station_id?.message} {...form.register('station_id')} />
        <div className="grid gap-4 sm:grid-cols-3">
          <Input label="Temperatura (°C)" type="number" step="any" required hint="Rango: -50 a 60" error={form.formState.errors.temperature_c?.message} {...form.register('temperature_c', { valueAsNumber: true })} />
          <Input label="Viento (m/s)" type="number" step="any" required hint="Rango: 0 a 100" error={form.formState.errors.wind_speed_ms?.message} {...form.register('wind_speed_ms', { valueAsNumber: true })} />
          <Input label="Dirección (°)" type="number" step="any" required hint="Rango: 0 a < 360" error={form.formState.errors.wind_direction_deg?.message} {...form.register('wind_direction_deg', { valueAsNumber: true })} />
        </div>
        <Input label="Fecha y hora de registro" type="datetime-local" required error={form.formState.errors.recorded_at?.message} {...form.register('recorded_at')} />
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={mutation.isPending}>Guardar registro</Button>
        </div>
      </form>
    </Modal>
  )
}
