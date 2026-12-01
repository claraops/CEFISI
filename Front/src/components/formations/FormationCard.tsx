import type { Formation } from '@/data/formations'
import type { SessionRecord } from '@/lib/db/types'
import { formatShortDate } from '@/lib/format'
import { Link } from 'react-router-dom'

type FormationCardProps = {
  formation: Formation
  session?: SessionRecord
}

function sessionAvailability(session: SessionRecord) {
  const remaining = Math.max(0, session.places - session.inscrits)

  if (session.statut === 'complete') {
    return 'Complet'
  }

  if (session.statut === 'bientot') {
    return 'Liste d’attente'
  }

  return `${remaining} ${remaining > 1 ? 'places restantes' : 'place restante'}`
}

export function FormationCard({ formation, session }: FormationCardProps) {
  const isSoon = formation.status === 'soon'

  return (
    <article className="flex h-full flex-col border border-brand-line bg-white p-5 transition-colors hover:border-slate-400">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={isSoon ? 'text-xs text-brand-muted' : 'text-xs font-medium text-primary'}>
          {formation.statusLabel}
        </span>
        <span className="rounded bg-brand-surface px-2 py-0.5 text-[11px] font-medium text-brand-ink">
          {formation.levelBadge}
        </span>
      </div>

      <h3 className="mt-3 text-lg leading-snug font-bold text-ink">{formation.shortTitle}</h3>
      <p className="mt-2 text-sm leading-6 text-brand-muted">{formation.tagline}</p>

      <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-brand-line pt-4 text-xs">
        <div>
          <dt className="text-brand-muted">Rentrée</dt>
          <dd className="mt-0.5 font-medium text-ink">
            {session ? formatShortDate(session.date) : formation.nextSessionShort}
          </dd>
        </div>
        <div>
          <dt className="text-brand-muted">Durée</dt>
          <dd className="mt-0.5 font-medium text-ink">{formation.durationBadge}</dd>
        </div>
      </dl>

      {session ? (
        <p className="mt-3 text-xs text-brand-muted">
          {session.mode}, {sessionAvailability(session)}
        </p>
      ) : null}

      <Link
        to={`/formations/${formation.slug}`}
        className="mt-auto inline-flex w-fit pt-5 text-sm font-medium text-primary hover:underline"
        aria-label={`Voir la formation ${formation.title}`}
      >
        {isSoon ? 'Découvrir le parcours' : 'Voir la formation'}
      </Link>
    </article>
  )
}
