import { useMemo, useState } from 'react'
import { Plus, RefreshCw, Search, UsersRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { EmptyState } from '@/components/shared/EmptyState'
import type { UserResponse } from '@/api/types'
import type { Role } from '@/lib/constants'
import { useAuthStore } from '@/store/auth.store'
import { UsersTable } from '../components/UsersTable'
import { UserFormModal } from '../components/UserFormModal'
import { useUpdateUser, useUsers } from '../hooks/useUsers'

export function UsersPage() {
  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)

  const currentUser = useAuthStore((s) => s.user)
  const { data: users = [], isLoading, isError, refetch, isFetching } = useUsers()
  const updateMutation = useUpdateUser()

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return users
    return users.filter((user) => {
      return (
        user.full_name.toLowerCase().includes(q) ||
        user.email.toLowerCase().includes(q) ||
        user.role.toLowerCase().includes(q)
      )
    })
  }, [users, search])

  const activeCount = users.filter((user) => user.is_active).length
  const adminCount = users.filter((user) => user.role === 'admin').length

  const updatingId = updateMutation.isPending
    ? (updateMutation.variables?.id ?? null)
    : null

  const handleRoleChange = (user: UserResponse, role: Role) => {
    if (role === user.role) return
    updateMutation.mutate({ id: user.id, payload: { role } })
  }

  const handleToggle = (user: UserResponse) => {
    updateMutation.mutate({
      id: user.id,
      payload: { is_active: !user.is_active },
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary mb-1">Control de acceso</p>
          <h2 className="text-2xl font-semibold tracking-tight text-fg">Usuarios y roles</h2>
          <p className="mt-1 text-sm text-fg-muted">
            Administra las cuentas, sus permisos y su estado en la plataforma.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => refetch()}
            leftIcon={<RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />}
          >
            Actualizar
          </Button>
          <Button onClick={() => setFormOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>
            Nuevo usuario
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-fg-muted">Total</p>
            <p className="mt-2 text-2xl font-semibold text-fg tabular-nums">{users.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-fg-muted">Activos</p>
            <p className="mt-2 text-2xl font-semibold text-success tabular-nums">{activeCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-fg-muted">Administradores</p>
            <p className="mt-2 text-2xl font-semibold text-primary tabular-nums">{adminCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-fg-muted">Inactivos</p>
            <p className="mt-2 text-2xl font-semibold text-fg-muted tabular-nums">
              {users.length - activeCount}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Listado de usuarios</CardTitle>
              <CardDescription>
                {filteredUsers.length} usuario{filteredUsers.length === 1 ? '' : 's'}
                {search ? ' (filtrados)' : ''}
              </CardDescription>
            </div>
          </div>
          <Input
            placeholder="Buscar por nombre, correo o rol..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
            aria-label="Buscar usuarios"
          />
        </CardHeader>
        <CardContent>
          {isError ? (
            <EmptyState
              icon={UsersRound}
              title="No se pudieron cargar los usuarios"
              description="Ocurrió un error al consultar la API. Verifica la conexión e inténtalo de nuevo."
              action={
                <Button variant="secondary" onClick={() => refetch()}>
                  Reintentar
                </Button>
              }
            />
          ) : (
            <UsersTable
              users={filteredUsers}
              isLoading={isLoading || isFetching}
              currentUserId={currentUser?.id}
              onRoleChange={handleRoleChange}
              onToggle={handleToggle}
              updatingId={updatingId}
            />
          )}
        </CardContent>
      </Card>

      <UserFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
      />
    </div>
  )
}
