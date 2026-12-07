import { useState } from 'react'
import { Link } from 'react-router-dom'
import { usePublishedFormations, usePublishedSessions } from '@/lib/content'
import { formatDate } from '@/lib/format'
import type { SessionMode } from '@/lib/db/types'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'

const allModes = 'Toutes les modalités'
const modes: Array<SessionMode | typeof allModes> = [
  allModes,
  'Présentiel',
  'Hybride',
  'Distanciel',
]

export function SessionsTable() {
  const formations = usePublishedFormations()
  const sessions = usePublishedSessions()
  const [mode, setMode] = useState<SessionMode | typeof allModes>(allModes)

  const filteredSessions =
    mode === allModes ? sessions : sessions.filter((session) => session.mode === mode)

  return (
    <section id="rentrees" className="scroll-mt-24 py-16 md:py-24">
      <Container className="flex flex-col gap-8">
        <SectionHeading
          title="Prochaines rentrées"
          description="Les dates et modalités des prochaines sessions. Les places indiquées sont mises à jour au fil des inscriptions."
          actions={
            <ButtonLink to="/contact" variant="secondary">
              Poser une question
            </ButtonLink>
          }
        />

        <div className="flex flex-col gap-3 rounded-md border border-brand-line bg-brand-surface p-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1" aria-label="Filtrer les sessions par modalité">
            {modes.map((option) => {
              const isActive = option === mode

              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setMode(option)}
                  className={[
                    'rounded px-3 py-2 text-xs font-semibold transition-colors',
                    isActive
                      ? 'bg-white text-primary shadow-soft'
                      : 'text-brand-muted hover:bg-white/60 hover:text-ink',
                  ].join(' ')}
                >
                  {option}
                </button>
              )
            })}
          </div>
          <p className="px-2 text-xs text-brand-muted sm:px-0" aria-live="polite">
            {filteredSessions.length}{' '}
            {filteredSessions.length > 1 ? 'sessions programmées' : 'session programmée'}
          </p>
        </div>

        {filteredSessions.length > 0 ? (
          <div className="overflow-hidden rounded-md border border-brand-line bg-white shadow-card">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-ink text-white">
                  <tr>
                    <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-white/70">
                      Rentrée
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-white/70">
                      Formation
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-white/70">
                      Modalité
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-white/70">
                      Places
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right text-xs font-semibold text-white/70">
                      Détail
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-line">
                  {filteredSessions.map((session) => {
                    const formation = formations.find(
                      (item) => item.slug === session.formationSlug,
                    )
                    const remaining = Math.max(0, session.places - session.inscrits)
                    const placesLabel =
                      session.statut === 'ouverte'
                        ? `${remaining} ${remaining > 1 ? 'places restantes' : 'place restante'}`
                        : session.statut === 'complete'
                          ? 'Complet'
                          : 'Liste d’attente'

                    return (
                      <tr key={session.id} className="transition-colors hover:bg-brand-surface">
                        <td className="px-5 py-4 whitespace-nowrap font-semibold text-ink">
                          {formatDate(session.date)}
                        </td>
                        <td className="px-5 py-4">
                          {formation ? (
                            <Link
                              to={`/formations/${formation.slug}`}
                              className="font-medium text-ink transition-colors hover:text-primary"
                            >
                              {formation.shortTitle}
                            </Link>
                          ) : (
                            <span className="font-medium text-ink">{session.label}</span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-brand-muted">{session.mode}</td>
                        <td className="px-5 py-4">
                          <span
                            className={[
                              'inline-flex rounded px-2 py-1 text-xs font-semibold',
                              session.statut === 'ouverte'
                                ? 'bg-sky-soft text-primary'
                                : 'bg-brand-surface text-brand-muted',
                            ].join(' ')}
                          >
                            {placesLabel}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          {formation ? (
                            <Link
                              to={`/formations/${formation.slug}`}
                              className="text-xs font-semibold text-primary hover:underline"
                            >
                              Voir la fiche
                            </Link>
                          ) : null}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <p className="border-t border-brand-line bg-brand-surface px-5 py-3 text-xs leading-5 text-brand-muted">
              Les places sont limitées. Les candidatures se font en ligne, puis un entretien est
              organisé avec l’équipe pédagogique.
            </p>
          </div>
        ) : (
          <div className="rounded-md border border-brand-line bg-white px-6 py-12 text-center shadow-card">
            <h3 className="text-lg font-bold text-ink">Aucune session pour cette modalité</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-brand-muted">
              Choisissez une autre modalité ou consultez le catalogue pour connaître les prochaines
              ouvertures.
            </p>
          </div>
        )}
      </Container>
    </section>
  )
}
