import { z } from 'zod'

/**
 * Espejo de components.schemas.LoginRequest (openapi.json):
 * - email: string, format email (required)
 * - password: string, minLength 1, maxLength 128 (required)
 */
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'El correo es obligatorio.')
    .email('Ingresa un correo electrónico válido.'),
  password: z
    .string()
    .min(1, 'La contraseña es obligatoria.')
    .max(128, 'La contraseña no puede superar 128 caracteres.'),
})

export type LoginFormValues = z.infer<typeof loginSchema>
