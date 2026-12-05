import { Activity, MapPinned, ShieldCheck, Wind } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { LoginForm } from '../components/LoginForm'
import { useAuthStore, selectIsAuthenticated } from '@/store/auth.store'

const features = [
  {
    icon: MapPinned,
    title: 'Mapa en tiempo real',
    description: 'Visualiza estaciones y zonas críticas con capas geoespaciales.',
  },
  {
    icon: Activity,
    title: 'Analítica ambiental',
    description: 'Series temporales, comparaciones y reportes por contaminante.',
  },
  {
    icon: ShieldCheck,
    title: 'Operación confiable',
    description: 'Trazabilidad de mediciones y control de acceso por rol.',
  },
]

export function LoginPage() {
  const isAuthenticated = useAuthStore(selectIsAuthenticated)
  if (isAuthenticated) return <Navigate to="/" replace />

  return (
    <div className="min-h-screen bg-bg flex">
      {/* Panel de marca */}
      <div className="relative hidden lg:flex lg:w-[52%] xl:w-[56%] overflow-hidden bg-[#08101E] p-12 xl:p-16 flex-col justify-between">
        {/* Fondo atmosférico */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_20%_30%,rgba(6,182,212,0.28),transparent_60%),radial-gradient(ellipse_50%_50%_at_75%_70%,rgba(16,185,129,0.18),transparent_60%),radial-gradient(ellipse_40%_40%_at_60%_10%,rgba(34,211,238,0.12),transparent_55%)]" />
        <div className="absolute inset-0 bg-dot-grid opacity-40 [mask-image:radial-gradient(ellipse_70%_70%_at_50%_50%,black,transparent)]" />
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-emerald-400/10 blur-3xl" />

        {/* Header marca */}
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-400 shadow-glow">
              <Wind className="h-6 w-6 text-[#08101E]" />
            </div>
            <div>
              <p className="text-xl font-semibold tracking-tight text-white">Aeris</p>
              <p className="text-xs text-cyan-200/70 tracking-wide uppercase">Air Quality Platform</p>
            </div>
          </div>
        </div>

        {/* Contenido central */}
        <div className="relative z-10 max-w-xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-200 mb-6">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Monitoreo ambiental inteligente
          </p>
          <h1 className="text-4xl xl:text-5xl font-semibold tracking-tight text-white leading-[1.1] text-balance">
            La calidad del aire,{' '}
            <span className="bg-gradient-to-r from-cyan-300 to-emerald-300 bg-clip-text text-transparent">
              en foco.
            </span>
          </h1>
          <p className="mt-5 text-base text-slate-300/90 leading-relaxed max-w-md">
            Plataforma integral para el monitoreo, análisis y visualización de la contaminación
            atmosférica. Datos confiables para decisiones que importan.
          </p>

          <div className="mt-10 space-y-5">
            {features.map((feature) => (
              <div key={feature.title} className="flex items-start gap-4 group">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-cyan-300 group-hover:bg-cyan-400/10 group-hover:border-cyan-400/20 transition-colors">
                  <feature.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{feature.title}</p>
                  <p className="text-sm text-slate-400 leading-relaxed">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer panel */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-500">
          <span>© 2026 Aeris Monitoring</span>
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Sistema operativo
          </span>
        </div>
      </div>

      {/* Panel de formulario */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Marca móvil */}
        <div className="lg:hidden flex items-center gap-3 p-6 pb-0">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-emerald-400">
            <Wind className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-lg font-semibold tracking-tight text-fg">Aeris</p>
            <p className="text-[11px] text-fg-muted uppercase tracking-wide">Air Quality Platform</p>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-[420px] animate-fade-in">
            <div className="mb-8">
              <p className="text-sm font-medium text-primary mb-2">Bienvenido de vuelta</p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-fg">
                Inicia sesión en tu cuenta
              </h2>
              <p className="mt-2 text-sm text-fg-muted leading-relaxed">
                Ingresa tus credenciales para acceder al panel de monitoreo.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-card">
              <LoginForm />
            </div>

            <p className="mt-8 text-center text-xs text-fg-subtle">
              Al continuar, aceptas el uso responsable de la información ambiental.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
