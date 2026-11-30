import { ArrowRight, Briefcase, CalendarDays, Code2, Network, Workflow } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Formation } from '@/data/formations'
import { Badge } from '@/components/ui/Badge'
import { ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

const formationIcons: Record<string, LucideIcon> = {
  'moa-si': Briefcase,
  cda: Code2,
  'no-code': Workflow,
  blockchain: Network,
}

const accentClassNames = [
  'from-primary/15 via-base-200 to-base-300',
  'from-sky-200/70 via-base-200 to-base-300',
  'from-emerald-200/60 via-base-200 to-base-300',
  'from-violet-200/60 via-base-200 to-base-300',
]

type FormationCardProps = {
  formation: Formation
  index?: number
}

export function FormationCard({ formation, index = 0 }: FormationCardProps) {
  const Icon = formationIcons[formation.slug] ?? Briefcase
  const accent = accentClassNames[index % accentClassNames.length]
  const isSoon = formation.status === 'soon'

  return (
    <Card className="group flex h-full flex-col overflow-hidden transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div
        className={`relative flex h-32 items-center justify-between overflow-hidden bg-gradient-to-br p-5 ${accent}`}
      >
        <div
          aria-hidden="true"
          className="absolute -top-10 -right-10 size-36 rounded-full bg-primary/15 blur-2xl"
        />
        <span className="relative inline-flex size-14 items-center justify-center rounded-[8px] border border-line bg-base-100/80 text-primary">
          <Icon className="size-7" aria-hidden="true" />
        </span>
        <Badge variant={isSoon ? 'outline' : 'solid'} className="relative">
          {formation.statusLabel}
        </Badge>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap gap-2">
          <Badge variant="solid">{formation.levelBadge}</Badge>
          <Badge variant="outline">{formation.durationBadge}</Badge>
        </div>

        <h3 className="text-[18px] leading-[26px] font-semibold text-base-content">
          {formation.title}
        </h3>

        <p className="text-sm leading-5 text-muted">{formation.tagline}</p>

        <div className="mt-auto flex flex-col gap-3 pt-2">
          <p className="inline-flex items-center gap-2 text-xs leading-4 text-muted">
            <CalendarDays className="size-4 shrink-0 text-primary" aria-hidden="true" />
            Prochaine rentrée : {formation.nextSessionShort}
          </p>
          <ButtonLink
            to={`/formations/${formation.slug}`}
            variant="secondary"
            size="sm"
            fullWidth
            aria-label={`Voir la formation ${formation.title}`}
          >
            {isSoon ? 'Découvrir le projet' : 'Voir la formation'}
            <ArrowRight className="size-4" aria-hidden="true" />
          </ButtonLink>
        </div>
      </div>
    </Card>
  )
}
