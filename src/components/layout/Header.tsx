import { LogOut, Menu, UserCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from './ThemeToggle'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { ROLE_LABELS } from '@/lib/constants'

interface HeaderProps {
  onMenuClick: () => void
  title?: string
  subtitle?: string
}

export function Header({ onMenuClick, title = 'Dashboard', subtitle }: HeaderProps) {
  const { user, logout, isLoggingOut } = useAuth()

  const initials = user?.full_name
    ? user.full_name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase())
        .join('')
    : 'U'

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-surface/80 px-4 sm:px-6 backdrop-blur-md">
      <div className="flex items-center gap-3 min-w-0">
        <Button
          variant="ghost"
          size="icon"
          onClick={onMenuClick}
          className="lg:hidden text-fg-muted"
          aria-label="Abrir menú"
        >
          <Menu className="h-5 w-5" />
        </Button>
        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-semibold tracking-tight text-fg truncate">{title}</h1>
          {subtitle && <p className="text-xs text-fg-muted truncate">{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-1 sm:gap-2">
        <ThemeToggle />

        <div className="hidden sm:block h-6 w-px bg-border mx-1" />

        <div className="flex items-center gap-3 pl-1">
          <div className="hidden md:flex flex-col items-end leading-tight">
            <span className="text-sm font-medium text-fg">{user?.full_name ?? 'Usuario'}</span>
            <span className="text-[11px] text-fg-muted">
              {user?.role ? ROLE_LABELS[user.role] : '—'}
            </span>
          </div>

          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-soft text-primary border border-primary/20 text-xs font-semibold shrink-0">
            {user ? initials : <UserCircle2 className="h-5 w-5" />}
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => logout()}
            loading={isLoggingOut}
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
            className="text-fg-muted hover:text-danger"
          >
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  )
}
