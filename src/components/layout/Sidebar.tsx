import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Map,
  RadioTower,
  Gauge,
  CloudSun,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Users,
  Wind,
  X,
  Globe,
} from 'lucide-react'
import { cn } from '@/lib/cn'
import { Button } from '@/components/ui/button'
import { useUiStore } from '@/store/ui.store'
import { useAuthStore } from '@/store/auth.store'

interface NavItem {
  to: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  end?: boolean
  adminOnly?: boolean
}

const navItems: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/geografia', label: 'Geografía', icon: Globe, adminOnly: true },
  { to: '/mapa', label: 'Mapa', icon: Map },
  { to: '/estaciones', label: 'Estaciones', icon: RadioTower },
  { to: '/mediciones', label: 'Mediciones', icon: Gauge },
  { to: '/meteorologia', label: 'Meteorología', icon: CloudSun },
  { to: '/analitica', label: 'Analítica', icon: BarChart3 },
  { to: '/usuarios', label: 'Usuarios', icon: Users, adminOnly: true },
]

interface SidebarProps {
  mobileOpen: boolean
  onMobileClose: () => void
}

export function Sidebar({ mobileOpen, onMobileClose }: SidebarProps) {
  const collapsed = useUiStore((s) => s.sidebarCollapsed)
  const toggleSidebar = useUiStore((s) => s.toggleSidebar)
  const user = useAuthStore((s) => s.user)
  const visibleItems = navItems.filter(
    (item) => !item.adminOnly || user?.role === 'admin',
  )

  return (
    <>
      {/* Overlay móvil */}
      {mobileOpen && (
        <button
          aria-label="Cerrar menú"
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={onMobileClose}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col border-r border-sidebar-border bg-sidebar text-sidebar-fg transition-all duration-300',
          'lg:static lg:z-auto lg:translate-x-0',
          collapsed ? 'lg:w-[72px]' : 'lg:w-[260px]',
          'w-[280px]',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )}
      >
        {/* Brand */}
        <div
          className={cn(
            'flex h-16 items-center border-b border-sidebar-border px-4 shrink-0',
            collapsed ? 'lg:justify-center lg:px-2' : 'justify-between',
          )}
        >
          <div className={cn('flex items-center gap-3 overflow-hidden', collapsed && 'lg:gap-0')}>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-emerald-400">
              <Wind className="h-5 w-5 text-[#08101E]" />
            </div>
            <div className={cn('min-w-0', collapsed && 'lg:hidden')}>
              <p className="text-base font-semibold tracking-tight text-white leading-none">Aeris</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-sidebar-muted">
                Air Quality
              </p>
            </div>
          </div>

          {/* Close mobile */}
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onMobileClose}
            className="lg:hidden text-sidebar-muted hover:text-white hover:bg-sidebar-hover"
            aria-label="Cerrar menú"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <p
            className={cn(
              'mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-sidebar-muted',
              collapsed && 'lg:hidden',
            )}
          >
            Plataforma
          </p>
          <ul className="space-y-1">
            {visibleItems.map((item) => {
              const Icon = item.icon
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={onMobileClose}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      cn(
                        'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150',
                        collapsed && 'lg:justify-center lg:px-2',
                        isActive
                          ? 'bg-sidebar-active text-cyan-300 shadow-[inset_3px_0_0_0_rgb(34,211,238)]'
                          : 'text-sidebar-muted hover:bg-sidebar-hover hover:text-white',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          className={cn(
                            'h-5 w-5 shrink-0 transition-colors',
                            isActive ? 'text-cyan-300' : 'text-sidebar-muted group-hover:text-white',
                          )}
                        />
                        <span className={cn('truncate', collapsed && 'lg:hidden')}>{item.label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* Collapse control (desktop) */}
        <div className="hidden lg:flex border-t border-sidebar-border p-3">
          <button
            onClick={toggleSidebar}
            className={cn(
              'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-sidebar-muted hover:bg-sidebar-hover hover:text-white transition-colors',
              collapsed && 'justify-center px-2',
            )}
            aria-label={collapsed ? 'Expandir sidebar' : 'Colapsar sidebar'}
            title={collapsed ? 'Expandir' : 'Colapsar'}
          >
            {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
            <span className={cn(collapsed && 'lg:hidden')}>Colapsar</span>
          </button>
        </div>
      </aside>
    </>
  )
}
