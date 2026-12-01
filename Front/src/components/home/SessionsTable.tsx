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
    <section id="rentrees" className="scroll-mt-24 bg-brand-surface py-14 md:py-20">
      <Container className="flex flex-col gap-7">
        <SectionHeading
          title="Prochaines rentrées"
          description="Les dates et modalités des prochaines sessions. Les places indiquées sont mises à jour au fil des inscriptions."
          actions={
            <ButtonLink to="/contact" variant="secondary">
              Poser une question
            </ButtonLink>
          }
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" aria-label="Filtrer par modalité">
            {modes.map((option) => {
              const isActive = option === mode

              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setMode(option)}
                  className={[
                    'rounded border px-3 py-1.5 text-xs font-medium transition-colors',
                    isActive
                      ? 'border-primary bg-primary text-white'
                      : 'border-brand-line bg-white text-ink hover:border-slate-400',
                  ].join(' ')}
                >
                  {option}
                </button>
              )
            })}
          </div>
          <p className="text-xs text-brand-muted" aria-live="polite">
            {filteredSessions.length}{' '}
            {filteredSessions.length > 1 ? 'sessions programmées' : 'session programmée'}
          </p>
        </div>

        {filteredSessions.length > 0 ? (
          <div className="overflow-x-auto border border-brand-line bg-white">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-brand-surface text-xs text-brand-muted">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-medium">
                    Rentrée
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-medium">
                    Formation
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-medium">
                    Modalité
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-medium">
                    Places
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-medium">
                    <span className="sr-only">Détail de la formation</span>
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
                    <tr key={session.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 whitespace-nowrap text-brand-ink">
                        {formatDate(session.date)}
                      </td>
                      <td className="px-4 py-3">
                        {formation ? (
                          <Link
                            to={`/formations/${formation.slug}`}
                            className="font-medium text-ink hover:text-primary"
                          >
                            {formation.shortTitle}
                          </Link>
                        ) : (
                          <span className="font-medium text-ink">{session.label}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-brand-muted">{session.mode}</td>
                      <td className="px-4 py-3 text-brand-muted">{placesLabel}</td>
                      <td className="px-4 py-3 text-right">
                        {formation ? (
                          <Link
                            to={`/formations/${formation.slug}`}
                            className="text-xs font-medium text-primary hover:underline"
                          >
                            Voir
                          </Link>
                        ) : null}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="border border-brand-line bg-white px-5 py-6 text-sm text-brand-muted">
            Aucune session n’est programmée pour cette modalité. Choisissez une autre modalité ou
            consultez le catalogue.
          </p>
        )}

        <p className="text-sm leading-6 text-brand-muted">
          Les places sont limitées. Les candidatures se font en ligne, puis un entretien est
          organisé avec l’équipe pédagogique.
        </p>
      </Container>
    </section>
  )
}
