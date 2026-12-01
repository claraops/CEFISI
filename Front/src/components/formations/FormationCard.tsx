import type { Formation } from '@/data/formations'
import { Link } from 'react-router-dom'

type FormationCardProps = {
  formation: Formation
  index?: number
}

export function FormationCard({ formation }: FormationCardProps) {
  const isSoon = formation.status === 'soon'

  return (
    <article className="flex h-full flex-col border border-brand-line bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={isSoon ? 'text-xs text-brand-muted' : 'text-xs font-medium text-primary'}>
          {formation.statusLabel}
        </span>
        <span className="text-xs text-brand-muted">{formation.durationBadge}</span>
      </div>

      <h3 className="mt-3 text-lg leading-snug font-bold text-ink">{formation.shortTitle}</h3>
      <p className="mt-2 text-sm leading-6 text-brand-muted">{formation.tagline}</p>

      <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-brand-line pt-4 text-xs">
        <div>
          <dt className="text-brand-muted">Niveau</dt>
          <dd className="mt-0.5 font-medium text-ink">{formation.levelBadge}</dd>
        </div>
        <div>
          <dt className="text-brand-muted">Rentrée</dt>
          <dd className="mt-0.5 font-medium text-ink">{formation.nextSessionShort}</dd>
        </div>
      </dl>

      <Link
        to={`/formations/${formation.slug}`}
        className="mt-5 inline-flex w-fit text-sm font-medium text-primary hover:underline"
        aria-label={`Voir la formation ${formation.title}`}
      >
        {isSoon ? 'Découvrir le parcours' : 'Voir la formation'}
      </Link>
    </article>
  )
}
