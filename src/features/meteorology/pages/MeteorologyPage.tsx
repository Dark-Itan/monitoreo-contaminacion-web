import { CloudSun } from 'lucide-react'
import { ComingSoonPage } from '@/components/shared/ComingSoonPage'

export function MeteorologyPage() {
  return (
    <ComingSoonPage
      icon={CloudSun}
      title="Meteorología"
      description="Aquí podrás consultar y registrar condiciones meteorológicas asociadas a las estaciones."
    />
  )
}
