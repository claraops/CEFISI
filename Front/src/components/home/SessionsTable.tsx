import { Link } from 'react-router-dom'
import { api } from '@/lib/api'
import { formatDate } from '@/lib/format'
import { sessionStatusLabel, type ApiNextSession } from '@/lib/home'
import { useAsync } from '@/lib/useAsync'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'

const loadSessions = () => api.get<ApiNextSession[]>('/sessions/next')

function SessionsSkeleton() {
  return (
    <div
      className="flex flex-col gap-2 rounded-md border border-brand-line bg-white p-4 shadow-card"
      role="status"
      aria-label="Chargement des prochaines rentrées"
    >
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="skeleton h-12 w-full" />
      ))}
    </div>
  )
}

export function SessionsTable() {
  const sessions = useAsync(loadSessions)

  return (
    <section id="rentrees" className="scroll-mt-24 py-10 md:py-12">
      <Container className="flex flex-col gap-6">
        <SectionHeading
          title="Prochaines rentrées"
          description="Les dates des prochaines sessions et l’état du recrutement."
          actions={
            <ButtonLink to="/contact" variant="secondary">
              Poser une question
            </ButtonLink>
          }
        />

        {sessions.status === 'loading' ? <SessionsSkeleton /> : null}

        {sessions.status === 'error' ? (
          <div role="alert" className="alert alert-error alert-soft items-start text-sm">
            <div className="flex flex-col gap-2">
              <span>Impossible de charger les prochaines rentrées pour le moment.</span>
              <div>
                <Button variant="secondary" size="sm" onClick={sessions.retry}>
                  Réessayer
                </Button>
              </div>
            </div>
          </div>
        ) : null}

        {sessions.status === 'ready' && sessions.data.length === 0 ? (
          <div className="rounded-md border border-brand-line bg-white px-6 py-12 text-center shadow-card">
            <h3 className="text-lg font-bold text-ink">Aucune rentrée programmée pour le moment</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-brand-muted">
              De nouvelles dates sont publiées régulièrement. Écrivez-nous pour être prévenu de la
              prochaine ouverture.
            </p>
            <ButtonLink to="/contact" className="mt-5">
              Nous contacter
            </ButtonLink>
          </div>
        ) : null}

        {sessions.status === 'ready' && sessions.data.length > 0 ? (
          <div className="overflow-hidden rounded-md border border-brand-line bg-white shadow-card">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[40rem] text-left text-sm">
                <caption className="sr-only">Prochaines rentrées</caption>
                <thead className="bg-ink text-white">
                  <tr>
                    <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-white/70">
                      Rentrée
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-white/70">
                      Formation
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-white/70">
                      Lieu
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-xs font-semibold text-white/70">
                      Recrutement
                    </th>
                    <th
                      scope="col"
                      className="px-5 py-3.5 text-right text-xs font-semibold text-white/70"
                    >
                      Détail
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-line">
                  {sessions.data.map((session) => (
                    <tr key={session.id} className="transition-colors hover:bg-brand-surface">
                      <td className="px-5 py-4 font-semibold whitespace-nowrap text-ink">
                        {formatDate(session.startDate)}
                      </td>
                      <td className="px-5 py-4">
                        <Link
                          to={`/formations/${session.training.slug}`}
                          className="font-medium text-ink transition-colors hover:text-primary"
                        >
                          {session.training.title}
                        </Link>
                        <span className="block text-xs text-brand-muted">
                          {session.training.level}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-brand-muted">
                        {session.location ?? 'À préciser'}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={[
                            'inline-flex rounded px-2 py-1 text-xs font-semibold',
                            session.status === 'OPEN'
                              ? 'bg-sky-soft text-primary'
                              : 'bg-brand-surface text-brand-muted',
                          ].join(' ')}
                        >
                          {sessionStatusLabel(session.status)}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          to={`/formations/${session.training.slug}`}
                          className="text-xs font-semibold text-primary hover:underline"
                        >
                          Voir la fiche
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="border-t border-brand-line bg-brand-surface px-5 py-3 text-xs leading-5 text-brand-muted">
              Les places sont limitées. Les candidatures se font en ligne, puis un entretien est
              organisé avec l’équipe pédagogique.
            </p>
          </div>
        ) : null}
      </Container>
    </section>
  )
}
