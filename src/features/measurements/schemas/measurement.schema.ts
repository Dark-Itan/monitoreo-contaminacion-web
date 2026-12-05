import { z } from 'zod'
import type { Pollutant } from '@/lib/constants'

/**
 * Rangos front-only (UX) por contaminante. El contrato solo exige value >= 0;
 * estos máximos son guardas de captura razonables para evitar errores obvios.
 */
export const POLLUTANT_MAX: Record<Pollutant, number> = {
  PM25: 1000,
  PM10: 1500,
  NO2: 2000,
  SO2: 2000,
  CO: 100,
  O3: 1000,
}

/**
 * Espejo de components.schemas.MeasurementCreate (openapi.json):
 * station_id uuid, pollutant enum, unit enum, value number min 0, measured_at datetime
 */
export const measurementCreateSchema = z
  .object({
    station_id: z.string().uuid('Selecciona una estación válida.'),
    pollutant: z.enum(['PM25', 'PM10', 'NO2', 'SO2', 'CO', 'O3'], {
      message: 'Selecciona un contaminante.',
    }),
    unit: z.enum(['µg/m³', 'ppm'], { message: 'Selecciona una unidad.' }),
    value: z
      .number()
      .refine((v) => Number.isFinite(v), 'El valor debe ser un número válido.')
      .min(0, 'El valor no puede ser negativo.'),
    measured_at: z.string().min(1, 'La fecha/hora de medición es obligatoria.'),
  })
  .superRefine((data, ctx) => {
    const max = POLLUTANT_MAX[data.pollutant as Pollutant]
    if (typeof max === 'number' && data.value > max) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['value'],
        message: `Para ${data.pollutant} el valor máximo permitido (front) es ${max}.`,
      })
    }
  })

export type MeasurementCreateFormValues = z.infer<typeof measurementCreateSchema>
