import { useEffect } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Modal } from '@/components/ui/modal'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import type { StationResponse } from '@/api/types'
import { POLLUTANTS, POLLUTANT_LABELS, UNITS } from '@/lib/constants'
import { measurementCreateSchema, POLLUTANT_MAX, type MeasurementCreateFormValues } from '../schemas/measurement.schema'
import { useCreateMeasurement } from '../hooks/useMeasurements'

interface Props {
  open: boolean
  onClose: () => void
  stations: StationResponse[]
}

function toLocalDatetimeInputValue(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function MeasurementFormModal({ open, onClose, stations }: Props) {
  const createMutation = useCreateMeasurement()
  const form = useForm<MeasurementCreateFormValues>({
    resolver: zodResolver(measurementCreateSchema) as Resolver<MeasurementCreateFormValues>,
    defaultValues: {
      station_id: '',
      pollutant: 'PM25',
      unit: 'µg/m³',
      value: 0,
      measured_at: toLocalDatetimeInputValue(new Date()),
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        station_id: stations[0]?.id ?? '',
        pollutant: 'PM25',
        unit: 'µg/m³',
        value: 0,
        measured_at: toLocalDatetimeInputValue(new Date()),
      })
    }
  }, [open, stations, form])

  const pollutant = form.watch('pollutant')
  const max = POLLUTANT_MAX[pollutant]

  const onSubmit = form.handleSubmit(async (values) => {
    // measured_at viene como datetime-local (sin zona). Se envía como ISO.
    const measuredAtIso = new Date(values.measured_at).toISOString()
    await createMutation.mutateAsync({
      station_id: values.station_id,
      pollutant: values.pollutant,
      unit: values.unit,
      value: values.value,
      measured_at: measuredAtIso,
    })
    onClose()
  })

  return (
    <Modal open={open} onClose={onClose} title="Nueva medición" description="Registra una medición de contaminante para una estación." size="lg">
      <form onSubmit={onSubmit} className="space-y-4">
        <Select
          label="Estación"
          required
          placeholder="Selecciona una estación"
          options={stations.map((s) => ({ value: s.id, label: `${s.name} (${s.code})` }))}
          error={form.formState.errors.station_id?.message}
          {...form.register('station_id')}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Contaminante"
            required
            options={POLLUTANTS.map((p) => ({ value: p, label: POLLUTANT_LABELS[p] }))}
            error={form.formState.errors.pollutant?.message}
            {...form.register('pollutant')}
          />
          <Select
            label="Unidad"
            required
            options={UNITS.map((u) => ({ value: u, label: u }))}
            error={form.formState.errors.unit?.message}
            {...form.register('unit')}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Valor"
            type="number"
            step="any"
            required
            hint={`Rango permitido (front): 0 a ${max} para ${POLLUTANT_LABELS[pollutant]}.`}
            error={form.formState.errors.value?.message}
            {...form.register('value', { valueAsNumber: true })}
          />
          <Input
            label="Fecha y hora de medición"
            type="datetime-local"
            required
            error={form.formState.errors.measured_at?.message}
            {...form.register('measured_at')}
          />
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={createMutation.isPending}>Guardar medición</Button>
        </div>
      </form>
    </Modal>
  )
}
