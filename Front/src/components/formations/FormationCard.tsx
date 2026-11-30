import { ArrowRight, CalendarDays, Clock3, GraduationCap } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Code2, Network, Workflow, Briefcase } from 'lucide-react'
import type { Formation } from '@/data/formations'
import { Badge } from '@/components/ui/Badge'
import { ButtonLink } from '@/components/ui/Button'

const formationIcons: Record<string, LucideIcon> = {
  'moa-si': Briefcase,
  cda: Code2,
  'no-code': Workflow,
  blockchain: Network,
}

const accents = [
  {
    cover: 'from-sky-500 via-sky-600 to-cyan-600',
    glow: 'bg-cyan-300/40',
    icon: 'text-sky-700',
  },
  {
    cover: 'from-teal-500 via-teal-600 to-emerald-600',
    glow: 'bg-emerald-300/40',
    icon: 'text-teal-700',
  },
  {
    cover: 'from-amber-400 via-orange-500 to-rose-500',
    glow: 'bg-amber-200/50',
    icon: 'text-amber-700',
  },
  {
    cover: 'from-violet-500 via-purple-600 to-indigo-600',
    glow: 'bg-violet-300/40',
    icon: 'text-violet-700',
  },
]

type FormationCardProps = {
  formation: Formation
  index?: number
}

export function FormationCard({ formation, index = 0 }: FormationCardProps) {
  const Icon = formationIcons[formation.slug] ?? Briefcase
  const accent = accents[index % accents.length]
  const isSoon = formation.status === 'soon'

  return (
    <article className="group card-lift relative flex h-full flex-col overflow-hidden rounded-3xl border border-brand-line/80 bg-white shadow-soft">
      <div className={`relative h-40 overflow-hidden bg-gradient-to-br ${accent.cover}`}>
        <div
          className="absolute inset-0 opacity-30 [background-image:radial-gradient(rgb(255_255_255/0.5)_1px,transparent_1px)] [background-size:16px_16px]"
          aria-hidden="true"
        />
        <div className={`absolute -right-8 -bottom-12 size-40 rounded-full blur-2xl ${accent.glow}`} aria-hidden="true" />
        <div className="relative flex h-full flex-col justify-between p-5">
          <div className="flex items-start justify-between gap-3">
            <span className="inline-flex size-12 items-center justify-center rounded-2xl border border-white/30 bg-white/15 text-white backdrop-blur">
              <Icon className="size-6" aria-hidden="true" />
            </span>
            <Badge variant={isSoon ? 'inverse' : 'inverse'} className="bg-white/90 text-ink backdrop-blur">
              {formation.statusLabel}
            </Badge>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border border-white/25 bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
              {formation.levelBadge}
            </span>
            <span className="rounded-full border border-white/15 px-2.5 py-1 text-[11px] font-medium text-white/85">
              {formation.durationBadge}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-6">
        <h3 className="text-[19px] leading-[1.3] font-bold tracking-[-0.02em] text-ink">
          {formation.shortTitle}
        </h3>

        <p className="text-sm leading-6 text-brand-muted">{formation.tagline}</p>

        <dl className="mt-auto grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-3 text-xs">
          <div className="flex items-start gap-2">
            <CalendarDays className="mt-0.5 size-4 shrink-0 text-sky-600" aria-hidden="true" />
            <div>
              <dt className="text-[10px] font-bold tracking-wide text-slate-400 uppercase">Rentrée</dt>
              <dd className="font-semibold text-ink">{formation.nextSessionShort}</dd>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <GraduationCap className="mt-0.5 size-4 shrink-0 text-teal-600" aria-hidden="true" />
            <div>
              <dt className="text-[10px] font-bold tracking-wide text-slate-400 uppercase">Niveau</dt>
              <dd className="font-semibold text-ink">{formation.levelBadge}</dd>
            </div>
          </div>
        </dl>

        <ButtonLink
          to={`/formations/${formation.slug}`}
          variant="secondary"
          size="sm"
          fullWidth
          aria-label={`Voir la formation ${formation.title}`}
          className="justify-between"
        >
          <span className="inline-flex items-center gap-2">
            <Clock3 className="size-4 text-sky-600" aria-hidden="true" />
            {isSoon ? 'Découvrir le projet' : 'Voir la formation'}
          </span>
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </ButtonLink>
      </div>
    </article>
  )
}
