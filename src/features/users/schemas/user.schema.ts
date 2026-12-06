import { z } from 'zod'

/**
 * Espejo de components.schemas.RegisterRequest (openapi.json):
 * - email: email (required)
 * - password: string, minLength 8, maxLength 128 (required)
 * - full_name: string, minLength 3, maxLength 120 (required)
 * - role: enum admin | tecnico | analista | consulta (required)
 */
export const userCreateSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(3, 'El nombre debe tener al menos 3 caracteres.')
    .max(120, 'El nombre no puede superar 120 caracteres.'),
  email: z
    .string()
    .trim()
    .min(1, 'El correo es obligatorio.')
    .email('Ingresa un correo electrónico válido.'),
  password: z
    .string()
    .min(8, 'La contraseña debe tener al menos 8 caracteres.')
    .max(128, 'La contraseña no puede superar 128 caracteres.'),
  role: z.enum(['admin', 'tecnico', 'analista', 'consulta'], {
    message: 'Selecciona un rol.',
  }),
})

export type UserCreateFormValues = z.infer<typeof userCreateSchema>
