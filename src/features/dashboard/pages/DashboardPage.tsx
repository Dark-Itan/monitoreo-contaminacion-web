import {
  Activity,
  ArrowUpRight,
  CloudSun,
  Gauge,
  Map,
  RadioTower,
  Wind,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/shared/EmptyState'
import { useAuthStore } from '@/store/auth.store'

const kpis = [
  {
    label: 'Estaciones activas',
    icon: RadioTower,
    hint: 'Total de estaciones en operación',
    color: 'text-cyan-500',
    bg: 'bg-cyan-500/10',
  },
  {
    label: 'Mediciones hoy',
    icon: Gauge,
    hint: 'Registros ingresados en el día',
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
  },
  {
    label: 'Zonas críticas',
    icon: Activity,
    hint: 'Áreas sobre el umbral permitido',
    color: 'text-amber-500',
    bg: 'bg-amber-500/10',
  },
  {
    label: 'Condición climática',
    icon: CloudSun,
    hint: 'Último registro meteorológico',
    color: 'text-sky-500',
    bg: 'bg-sky-500/10',
  },
]

export function DashboardPage() {
  const user = useAuthStore((s) => s.user)
  const firstName = user?.full_name?.split(' ').filter(Boolean)[0] ?? 'Usuario'

  return (
    <div className="space-y-6">
      {/* Bienvenida */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-card">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_90%_20%,rgba(6,182,212,0.16),transparent_60%),radial-gradient(ellipse_40%_50%_at_70%_80%,rgba(16,185,129,0.10),transparent_60%)]" />
        <div className="absolute right-6 top-1/2 -translate-y-1/2 hidden md:flex h-28 w-28 items-center justify-center rounded-full bg-primary/5 border border-primary/10">
          <Wind className="h-14 w-14 text-primary/40" />
        </div>
        <div className="relative">
          <Badge variant="primary" className="mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Plataforma activa
          </Badge>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-fg">
            Hola, {firstName} 👋
          </h2>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-fg-muted leading-relaxed">
            Este es tu panel de monitoreo de calidad del aire. Aquí verás el estado de las estaciones,
            las mediciones recientes y las zonas que requieren atención.
          </p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <Card key={kpi.label} className="relative overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-3 min-w-0">
                    <p className="text-sm font-medium text-fg-muted">{kpi.label}</p>
                    <div className="flex items-end gap-2">
                      <span className="text-3xl font-semibold tracking-tight text-fg tabular-nums">—</span>
                    </div>
                    <p className="text-xs text-fg-subtle">{kpi.hint}</p>
                  </div>
                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${kpi.bg} ${kpi.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Contenido principal */}
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex-row items-start justify-between space-y-0 gap-4">
            <div className="space-y-1.5">
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Tendencia de contaminación
              </CardTitle>
              <CardDescription>
                Evolución reciente por contaminante. Los datos aparecerán cuando se registren mediciones.
              </CardDescription>
            </div>
            <Badge variant="outline">Próximamente</Badge>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-4 items-end h-48 px-2">
                {[40, 65, 45, 80, 55, 70, 50].map((h, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-2">
                    <Skeleton className="w-full rounded-t-md rounded-b-sm" style={{ height: `${h}%` }} />
                    <Skeleton className="h-3 w-8" />
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-center gap-4 pt-2 text-xs text-fg-muted">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary/50" />PM₂.₅</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400/50" />PM₁₀</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-400/50" />NO₂</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Map className="h-5 w-5 text-primary" />
              Vista rápida del mapa
            </CardTitle>
            <CardDescription>Acceso directo al mapa de calor y zonas críticas.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative rounded-xl border border-border bg-surface-2 overflow-hidden h-48 mb-4">
              <div className="absolute inset-0 bg-dot-grid opacity-60" />
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_50%_at_40%_45%,rgba(6,182,212,0.20),transparent_70%),radial-gradient(ellipse_35%_35%_at_65%_60%,rgba(16,185,129,0.15),transparent_70%)]" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <Map className="h-8 w-8 text-fg-subtle mx-auto mb-2" />
                  <p className="text-xs text-fg-muted">Mapa interactivo</p>
                </div>
              </div>
            </div>
            <Link
              to="/mapa"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary-hover transition-colors"
            >
              Ir al mapa
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Tabla/actividad reciente */}
      <Card>
        <CardHeader className="flex-row items-start justify-between space-y-0 gap-4">
          <div className="space-y-1.5">
            <CardTitle>Actividad reciente</CardTitle>
            <CardDescription>Últimas mediciones registradas en el sistema.</CardDescription>
          </div>
          <Badge variant="outline">Sin datos</Badge>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={Gauge}
            title="Aún no hay mediciones"
            description="Cuando se registren mediciones, verás aquí un resumen de la actividad más reciente."
            className="py-10"
          />
        </CardContent>
      </Card>
    </div>
  )
}
