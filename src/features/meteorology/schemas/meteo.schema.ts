import { z } from 'zod'

/**
 * Espejo de components.schemas.MeteoCreate (openapi.json):
 * station_id uuid, temperature_c (-50..60), wind_speed_ms (0..100),
 * wind_direction_deg (0 <= x < 360), recorded_at datetime
 */
export const meteoCreateSchema = z.object({
  station_id: z.string().uuid('Selecciona una estación válida.'),
  temperature_c: z
    .number()
    .refine((v) => Number.isFinite(v), 'La temperatura debe ser un número válido.')
    .min(-50, 'La temperatura mínima es -50 °C.')
    .max(60, 'La temperatura máxima es 60 °C.'),
  wind_speed_ms: z
    .number()
    .refine((v) => Number.isFinite(v), 'La velocidad del viento debe ser un número válido.')
    .min(0, 'La velocidad mínima es 0 m/s.')
    .max(100, 'La velocidad máxima es 100 m/s.'),
  wind_direction_deg: z
    .number()
    .refine((v) => Number.isFinite(v), 'La dirección debe ser un número válido.')
    .min(0, 'La dirección mínima es 0°.')
    .lt(360, 'La dirección debe ser menor a 360°.'),
  recorded_at: z.string().min(1, 'La fecha/hora de registro es obligatoria.'),
})

export type MeteoCreateFormValues = z.infer<typeof meteoCreateSchema>
