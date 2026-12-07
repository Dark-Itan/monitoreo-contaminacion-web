import { useEffect, useState } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff } from 'lucide-react'
import { Modal } from '@/components/ui/modal'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import type { RegisterRequest } from '@/api/types'
import { ROLES, ROLE_LABELS } from '@/lib/constants'
import {
  userCreateSchema,
  type UserCreateFormValues,
} from '../schemas/user.schema'
import { useCreateUser } from '../hooks/useUsers'

interface UserFormModalProps {
  open: boolean
  onClose: () => void
}

const emptyValues: UserCreateFormValues = {
  full_name: '',
  email: '',
  password: '',
  role: 'consulta',
}

export function UserFormModal({ open, onClose }: UserFormModalProps) {
  const createMutation = useCreateUser()
  const [showPassword, setShowPassword] = useState(false)
  const [emailReadOnly, setEmailReadOnly] = useState(true)
  const [passReadOnly, setPassReadOnly] = useState(true)
  const form = useForm<UserCreateFormValues>({
    resolver: zodResolver(userCreateSchema) as Resolver<UserCreateFormValues>,
    defaultValues: emptyValues,
  })

  useEffect(() => {
    if (open) {
      form.reset(emptyValues)
      setShowPassword(false)
      setEmailReadOnly(true)
      setPassReadOnly(true)
    } else {
      form.reset(emptyValues)
      setShowPassword(false)
      setEmailReadOnly(true)
      setPassReadOnly(true)
    }
  }, [open, form])

  const onSubmit = form.handleSubmit(async (values) => {
    const payload: RegisterRequest = {
      email: values.email.trim().toLowerCase(),
      password: values.password,
      full_name: values.full_name.trim(),
      role: values.role,
    }
    await createMutation.mutateAsync(payload)
    onClose()
  })

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Nuevo usuario"
      description="Crea una cuenta y asigna su rol de acceso."
      size="lg"
    >
      <form key={open ? 'open' : 'closed'} onSubmit={onSubmit} className="space-y-4" autoComplete="off">
        <Input
          label="Nombre completo"
          placeholder="María López"
          error={form.formState.errors.full_name?.message}
          required
          {...form.register('full_name')}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Correo electrónico"
            type="email"
            placeholder="usuario@aeris.com"
            autoComplete="off"
            readOnly={emailReadOnly}
            onFocus={() => setEmailReadOnly(false)}
            error={form.formState.errors.email?.message}
            required
            {...form.register('email')}
          />
          <div className="relative">
            <Input
              label="Contraseña"
              type={showPassword ? 'text' : 'password'}
              placeholder="Mínimo 8 caracteres"
              autoComplete="new-password"
              readOnly={passReadOnly}
              onFocus={() => setPassReadOnly(false)}
              error={form.formState.errors.password?.message}
              required
              className="pr-10"
              {...form.register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-[34px] text-fg-muted hover:text-fg transition-colors"
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <Select
          label="Rol"
          required
          options={ROLES.map((role) => ({ value: role, label: ROLE_LABELS[role] }))}
          error={form.formState.errors.role?.message}
          {...form.register('role')}
        />
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} type="button">
            Cancelar
          </Button>
          <Button type="submit" loading={createMutation.isPending}>
            Crear usuario
          </Button>
        </div>
      </form>
    </Modal>
  )
}
