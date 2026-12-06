import { Power, ShieldCheck, UsersRound } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableEmptyRow,
} from '@/components/ui/table'
import type { UserResponse } from '@/api/types'
import { ROLES, ROLE_LABELS, type Role } from '@/lib/constants'
import { formatDate } from '@/lib/format'

interface UsersTableProps {
  users: UserResponse[]
  isLoading: boolean
  currentUserId?: string
  onRoleChange: (user: UserResponse, role: Role) => void
  onToggle: (user: UserResponse) => void
  updatingId?: string | null
}

function initials(fullName: string) {
  return fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

function roleBadgeVariant(role: Role) {
  if (role === 'admin') return 'primary' as const
  if (role === 'tecnico') return 'success' as const
  if (role === 'analista') return 'warning' as const
  return 'default' as const
}

export function UsersTable({
  users,
  isLoading,
  currentUserId,
  onRoleChange,
  onToggle,
  updatingId,
}: UsersTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <div className="rounded-lg border border-border overflow-hidden">
          <div className="p-4 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-40" />
                </div>
                <Skeleton className="h-8 w-32 rounded-md" />
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Usuario</TableHead>
          <TableHead>Rol</TableHead>
          <TableHead>Estado</TableHead>
          <TableHead>Creado</TableHead>
          <TableHead className="text-right">Acciones</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.length === 0 ? (
          <TableEmptyRow
            colSpan={5}
            icon={<UsersRound className="h-8 w-8" />}
            message="No hay usuarios para mostrar."
          />
        ) : (
          users.map((user) => {
            const isSelf = user.id === currentUserId
            const isUpdating = updatingId === user.id
            return (
              <TableRow key={user.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary text-xs font-semibold">
                      {initials(user.full_name) || 'U'}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-fg truncate">
                        {user.full_name}
                        {isSelf && (
                          <span className="ml-2 text-[10px] uppercase tracking-wide text-primary">
                            tú
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-fg-muted truncate">{user.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Badge variant={roleBadgeVariant(user.role)}>
                      <ShieldCheck className="h-3 w-3" />
                      {ROLE_LABELS[user.role]}
                    </Badge>
                    <Select
                      aria-label={`Cambiar rol de ${user.full_name}`}
                      containerClassName="w-[140px]"
                      className="h-8 text-xs"
                      value={user.role}
                      disabled={isSelf || isUpdating}
                      options={ROLES.map((role) => ({
                        value: role,
                        label: ROLE_LABELS[role],
                      }))}
                      onChange={(e) => onRoleChange(user, e.target.value as Role)}
                      title={
                        isSelf
                          ? 'No puedes cambiar tu propio rol'
                          : 'Cambiar rol'
                      }
                    />
                  </div>
                </TableCell>
                <TableCell>
                  {user.is_active ? (
                    <Badge variant="success">
                      <span className="h-1.5 w-1.5 rounded-full bg-success" />
                      Activo
                    </Badge>
                  ) : (
                    <Badge variant="default">
                      <span className="h-1.5 w-1.5 rounded-full bg-fg-subtle" />
                      Inactivo
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-fg-muted text-xs whitespace-nowrap">
                  {formatDate(user.created_at)}
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onToggle(user)}
                      disabled={isSelf || isUpdating}
                      aria-label={
                        user.is_active ? 'Desactivar usuario' : 'Activar usuario'
                      }
                      title={
                        isSelf
                          ? 'No puedes desactivar tu propio usuario'
                          : user.is_active
                            ? 'Desactivar'
                            : 'Activar'
                      }
                      loading={isUpdating}
                      className={
                        user.is_active
                          ? 'text-fg-muted hover:text-warning'
                          : 'text-fg-muted hover:text-success'
                      }
                    >
                      <Power className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            )
          })
        )}
      </TableBody>
    </Table>
  )
}
