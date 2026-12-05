import { RadioTower } from 'lucide-react'
import { ComingSoonPage } from '@/components/shared/ComingSoonPage'

export function StationsPage() {
  return (
    <ComingSoonPage
      icon={RadioTower}
      title="Gestión de estaciones"
      description="Aquí podrás registrar, editar y administrar las estaciones de monitoreo y su estado operativo."
    />
  )
}
