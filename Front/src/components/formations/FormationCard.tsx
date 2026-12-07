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
    <article className="group flex h-full flex-col overflow-hidden rounded-md border border-brand-line bg-white shadow-card transition duration-200 ease-out hover:-translate-y-1 hover:border-slate-300 hover:shadow-lift">
      <div className="flex items-center justify-between gap-3 bg-ink px-5 py-3.5">
        <span className="text-xs font-semibold tracking-wide text-white/85">
          {formation.levelBadge}
        </span>
        <span
          className={[
            'rounded px-2.5 py-1 text-[11px] font-semibold',
            isSoon ? 'bg-white/10 text-white/75' : 'bg-white text-primary',
          ].join(' ')}
        >
          {formation.statusLabel}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg leading-snug font-bold text-ink transition-colors group-hover:text-primary">
          {formation.shortTitle}
        </h3>
        <p className="mt-2 text-sm leading-6 text-brand-muted">{formation.tagline}</p>

        <dl className="mt-5 grid grid-cols-2 gap-3 rounded-md bg-brand-surface p-3 text-xs">
          <div>
            <dt className="text-brand-muted">Rentrée</dt>
            <dd className="mt-0.5 font-semibold text-ink">
              {session ? formatShortDate(session.date) : formation.nextSessionShort}
            </dd>
          </div>
          <div>
            <dt className="text-brand-muted">Durée</dt>
            <dd className="mt-0.5 font-semibold text-ink">{formation.durationBadge}</dd>
          </div>
        </dl>

        {session ? (
          <p className="mt-3 flex items-center justify-between gap-3 text-xs text-brand-muted">
            <span>{session.mode}</span>
            <span className="font-medium text-ink">{sessionAvailability(session)}</span>
          </p>
        ) : null}

        <div className="mt-auto pt-5">
          <div className="border-t border-brand-line pt-4">
            <Link
              to={`/formations/${formation.slug}`}
              className="inline-flex items-center text-sm font-semibold text-primary transition-colors hover:text-sky-deep"
              aria-label={`Voir la formation ${formation.title}`}
            >
              {isSoon ? 'Découvrir le parcours' : 'Voir la formation'}
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
