import { z } from 'zod'

/**
 * Espejo de components.schemas.StationCreate (openapi.json):
 * - name: string, minLength 3, maxLength 100 (required)
 * - code: string, minLength 3, maxLength 20, pattern ^[A-Za-z0-9]+$ (required)
 * - description: string, maxLength 500 (required)
 * - lat: number, min -90, max 90 (required)
 * - lon: number, min -180, max 180 (required)
 * - elevation_m: number, min -500, max 9000 (required)
 * - zone_id: uuid | null (optional)
 */
export const stationCreateSchema = z.object({
  name: z
    .string()
    .min(3, 'El nombre debe tener al menos 3 caracteres.')
    .max(100, 'El nombre no puede superar 100 caracteres.'),
  code: z
    .string()
    .min(3, 'El código debe tener al menos 3 caracteres.')
    .max(20, 'El código no puede superar 20 caracteres.')
    .regex(/^[A-Za-z0-9]+$/, 'El código solo puede contener letras y números (sin espacios).'),
  description: z
    .string()
    .max(500, 'La descripción no puede superar 500 caracteres.'),
  lat: z
    .number()
    .refine((v) => Number.isFinite(v), 'La latitud debe ser un número válido.')
    .min(-90, 'La latitud mínima es -90.')
    .max(90, 'La latitud máxima es 90.'),
  lon: z
    .number()
    .refine((v) => Number.isFinite(v), 'La longitud debe ser un número válido.')
    .min(-180, 'La longitud mínima es -180.')
    .max(180, 'La longitud máxima es 180.'),
  elevation_m: z
    .number()
    .refine((v) => Number.isFinite(v), 'La elevación debe ser un número válido.')
    .min(-500, 'La elevación mínima es -500 m.')
    .max(9000, 'La elevación máxima es 9000 m.'),
  zone_id: z
    .string()
    .uuid('El ID de zona debe ser un UUID válido.')
    .optional()
    .or(z.literal(''))
    .transform((v) => (v ? v : undefined)),
})

export type StationCreateFormValues = z.infer<typeof stationCreateSchema>

/**
 * Espejo de components.schemas.StationUpdate (openapi.json):
 * - name: string min 3 max 100 | null (optional)
 * - description: string max 500 | null (optional)
 * - is_active: boolean | null (optional)
 */
export const stationUpdateSchema = z.object({
  name: z
    .string()
    .min(3, 'El nombre debe tener al menos 3 caracteres.')
    .max(100, 'El nombre no puede superar 100 caracteres.'),
  description: z
    .string()
    .max(500, 'La descripción no puede superar 500 caracteres.'),
})

export type StationUpdateFormValues = z.infer<typeof stationUpdateSchema>
