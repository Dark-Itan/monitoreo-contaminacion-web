import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header } from './Header'

const pageMeta: Record<string, { title: string; subtitle?: string }> = {
  '/': { title: 'Dashboard', subtitle: 'Resumen general de la calidad del aire' },
  '/mapa': { title: 'Mapa', subtitle: 'Visualización geoespacial y zonas críticas' },
  '/estaciones': { title: 'Estaciones', subtitle: 'Gestión de estaciones de monitoreo' },
  '/mediciones': { title: 'Mediciones', subtitle: 'Registro y consulta de mediciones' },
  '/meteorologia': { title: 'Meteorología', subtitle: 'Condiciones meteorológicas por estación' },
  '/analitica': { title: 'Analítica', subtitle: 'Series, comparaciones y reportes' },
  '/usuarios': { title: 'Usuarios', subtitle: 'Gestión de usuarios y roles' },
}

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const meta = pageMeta[location.pathname] ?? { title: 'Aeris' }

  return (
    <div className="min-h-screen bg-bg flex">
      <Sidebar mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          onMenuClick={() => setMobileOpen(true)}
          title={meta.title}
          subtitle={meta.subtitle}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[1600px] animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
