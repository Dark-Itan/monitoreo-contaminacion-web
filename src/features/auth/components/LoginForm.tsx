import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Lock, Mail, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { loginSchema, type LoginFormValues } from '../schemas/login.schema'
import { useAuth } from '../hooks/useAuth'
import { getApiErrorMessage } from '@/api/client'

export function LoginForm() {
  const { login, isLoggingIn } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
    mode: 'onTouched',
  })

  useEffect(() => {
    reset({ email: '', password: '' })
    setFormError(null)
  }, [reset])

  const onSubmit = async (values: LoginFormValues) => {
    setFormError(null)
    try {
      await login(values)
    } catch (error) {
      setFormError(getApiErrorMessage(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      {formError && (
        <div
          className="rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger"
          role="alert"
        >
          {formError}
        </div>
      )}

      <Input
        label="Correo electrónico"
        type="email"
        autoComplete="email"
        placeholder="admin@monitoreo.com"
        leftIcon={<Mail className="h-4 w-4" />}
        error={errors.email?.message}
        required
        {...register('email')}
      />

      <Input
        label="Contraseña"
        type={showPassword ? 'text' : 'password'}
        autoComplete="current-password"
        placeholder="Ingresa tu contraseña"
        leftIcon={<Lock className="h-4 w-4" />}
        error={errors.password?.message}
        required
        rightIcon={
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="pointer-events-auto text-fg-subtle transition-colors hover:text-fg"
            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            tabIndex={-1}
          >
            {showPassword ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          </button>
        }
        {...register('password')}
      />

      <Button
        type="submit"
        fullWidth
        size="lg"
        loading={isLoggingIn}
        rightIcon={<ArrowRight className="h-4 w-4" />}
        className="mt-2"
      >
        {isLoggingIn ? 'Iniciando sesión...' : 'Iniciar sesión'}
      </Button>

      <p className="text-center text-xs text-fg-muted pt-1">
        Acceso restringido a personal autorizado.
      </p>
    </form>
  )
}
