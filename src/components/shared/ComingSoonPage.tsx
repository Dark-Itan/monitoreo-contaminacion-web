import type { LucideIcon } from 'lucide-react'
import { Construction } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

interface ComingSoonPageProps {
  title: string
  description: string
  icon?: LucideIcon
}

export function ComingSoonPage({ title, description, icon: Icon = Construction }: ComingSoonPageProps) {
  return (
    <div className="space-y-6">
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="relative px-6 py-16 sm:py-20 text-center">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_60%_at_50%_0%,rgba(6,182,212,0.10),transparent_70%)]" />
            <div className="relative mx-auto max-w-md">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary border border-primary/10">
                <Icon className="h-8 w-8" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-2">En construcción</p>
              <h2 className="text-2xl font-semibold tracking-tight text-fg">{title}</h2>
              <p className="mt-3 text-sm text-fg-muted leading-relaxed">{description}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
