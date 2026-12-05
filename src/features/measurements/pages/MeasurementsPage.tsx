import { Gauge } from 'lucide-react'
import { ComingSoonPage } from '@/components/shared/ComingSoonPage'

export function MeasurementsPage() {
  return (
    <ComingSoonPage
      icon={Gauge}
      title="Mediciones"
      description="Aquí podrás consultar, registrar e importar mediciones de contaminantes por estación."
    />
  )
}
