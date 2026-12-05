import { useEffect } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Modal } from '@/components/ui/modal'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import type { StationCreate, StationResponse, StationUpdate } from '@/api/types'
import {
  stationCreateSchema,
  stationUpdateSchema,
  type StationCreateFormValues,
  type StationUpdateFormValues,
} from '../schemas/station.schema'
import { useCreateStation, useUpdateStation } from '../hooks/useStations'

interface StationFormModalProps {
  open: boolean
  onClose: () => void
  station?: StationResponse | null
}

export function StationFormModal({ open, onClose, station }: StationFormModalProps) {
  const isEditing = Boolean(station)
  const createMutation = useCreateStation()
  const updateMutation = useUpdateStation()

  const createForm = useForm<StationCreateFormValues>({
    resolver: zodResolver(stationCreateSchema) as Resolver<StationCreateFormValues>,
    defaultValues: {
      name: '',
      code: '',
      description: '',
      lat: 0,
      lon: 0,
      elevation_m: 0,
      zone_id: '',
    },
  })

  const updateForm = useForm<StationUpdateFormValues>({
    resolver: zodResolver(stationUpdateSchema) as Resolver<StationUpdateFormValues>,
    defaultValues: { name: '', description: '' },
  })

  useEffect(() => {
    if (!open) return
    if (station) {
      updateForm.reset({ name: station.name, description: station.description })
    } else {
      createForm.reset({
        name: '',
        code: '',
        description: '',
        lat: 0,
        lon: 0,
        elevation_m: 0,
        zone_id: '',
      })
    }
  }, [open, station, createForm, updateForm])

  const handleCreate = createForm.handleSubmit(async (values) => {
    const payload: StationCreate = {
      name: values.name,
      code: values.code,
      description: values.description,
      lat: values.lat,
      lon: values.lon,
      elevation_m: values.elevation_m,
      ...(values.zone_id ? { zone_id: values.zone_id } : {}),
    }
    await createMutation.mutateAsync(payload)
    onClose()
  })

  const handleUpdate = updateForm.handleSubmit(async (values) => {
    if (!station) return
    const payload: StationUpdate = {
      name: values.name,
      description: values.description,
    }
    await updateMutation.mutateAsync({ id: station.id, payload })
    onClose()
  })

  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Editar estación' : 'Nueva estación'}
      description={
        isEditing
          ? 'Actualiza el nombre o la descripción de la estación.'
          : 'Registra una nueva estación de monitoreo.'
      }
      size="lg"
    >
      {isEditing ? (
        <form onSubmit={handleUpdate} className="space-y-4">
          <Input
            label="Nombre"
            placeholder="Estación Centro"
            error={updateForm.formState.errors.name?.message}
            required
            {...updateForm.register('name')}
          />
          <div className="space-y-1.5">
            <label htmlFor="station-description-edit" className="block text-sm font-medium text-fg">
              Descripción <span className="text-danger">*</span>
            </label>
            <textarea
              id="station-description-edit"
              rows={3}
              placeholder="Descripción de la estación..."
              className="flex w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:border-primary"
              {...updateForm.register('description')}
            />
            {updateForm.formState.errors.description?.message && (
              <p className="text-xs text-danger" role="alert">
                {updateForm.formState.errors.description.message}
              </p>
            )}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={onClose} type="button">
              Cancelar
            </Button>
            <Button type="submit" loading={isPending}>
              Guardar cambios
            </Button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Nombre"
              placeholder="Estación Centro"
              error={createForm.formState.errors.name?.message}
              required
              {...createForm.register('name')}
            />
            <Input
              label="Código"
              placeholder="EST001"
              hint="Solo letras y números, 3-20 caracteres."
              error={createForm.formState.errors.code?.message}
              required
              {...createForm.register('code')}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="station-description" className="block text-sm font-medium text-fg">
              Descripción <span className="text-danger">*</span>
            </label>
            <textarea
              id="station-description"
              rows={3}
              placeholder="Describe la ubicación o propósito de la estación..."
              className="flex w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:border-primary"
              {...createForm.register('description')}
            />
            {createForm.formState.errors.description?.message && (
              <p className="text-xs text-danger" role="alert">
                {createForm.formState.errors.description.message}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Latitud"
              type="number"
              step="any"
              placeholder="-0.1807"
              error={createForm.formState.errors.lat?.message}
              required
              {...createForm.register('lat', { valueAsNumber: true })}
            />
            <Input
              label="Longitud"
              type="number"
              step="any"
              placeholder="-78.4678"
              error={createForm.formState.errors.lon?.message}
              required
              {...createForm.register('lon', { valueAsNumber: true })}
            />
            <Input
              label="Elevación (m)"
              type="number"
              step="any"
              placeholder="2850"
              error={createForm.formState.errors.elevation_m?.message}
              required
              {...createForm.register('elevation_m', { valueAsNumber: true })}
            />
          </div>

          <Input
            label="ID de zona (opcional)"
            placeholder="UUID de la zona"
            hint="Déjalo vacío si la estación no pertenece a una zona."
            error={createForm.formState.errors.zone_id?.message}
            {...createForm.register('zone_id')}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={onClose} type="button">
              Cancelar
            </Button>
            <Button type="submit" loading={isPending}>
              Crear estación
            </Button>
          </div>
        </form>
      )}
    </Modal>
  )
}
