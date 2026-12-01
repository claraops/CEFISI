import { usePublishedFormations, usePublishedSessions } from '@/lib/content'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { FormationCard } from '@/components/formations/FormationCard'
import { formatDate } from '@/lib/format'

const statusLabels: Record<string, string> = {
  ouverte: 'Inscriptions ouvertes',
  complete: 'Complet',
  bientot: 'Bientôt',
}

export function SessionsSection() {
  const formations = usePublishedFormations()
  const sessions = usePublishedSessions()
  const highlighted = formations.filter((formation) => formation.featured).slice(0, 3)
  const cards = highlighted.length > 0 ? highlighted : formations.slice(0, 3)

  return (
    <section id="formations" className="scroll-mt-24 py-14 md:py-20">
      <Container className="flex flex-col gap-8">
        <SectionHeading
          title="Nos formations"
          description="Des parcours certifiants reconnus par les entreprises, construits autour de projets réels et d’un accompagnement individualisé."
          actions={
            <ButtonLink to="/formations" variant="secondary">
              Tout le catalogue
            </ButtonLink>
          }
        />

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {cards.map((formation) => (
            <FormationCard key={formation.slug} formation={formation} />
          ))}
        </div>

        {sessions.length > 0 ? (
          <div className="mt-2">
            <h3 className="text-lg font-bold text-ink">Prochaines rentrées</h3>
            <div className="mt-3 overflow-x-auto border border-brand-line">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-brand-surface text-xs text-brand-muted">
                  <tr>
                    <th scope="col" className="px-4 py-2.5 font-medium">
                      Date
                    </th>
                    <th scope="col" className="px-4 py-2.5 font-medium">
                      Formation
                    </th>
                    <th scope="col" className="px-4 py-2.5 font-medium">
                      Modalité
                    </th>
                    <th scope="col" className="px-4 py-2.5 font-medium">
                      Statut
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-line">
                  {sessions.slice(0, 3).map((session) => {
                    const formation = formations.find(
                      (item) => item.slug === session.formationSlug,
                    )
                    const remaining = Math.max(0, session.places - session.inscrits)

                    return (
                      <tr key={session.id}>
                        <td className="px-4 py-3 whitespace-nowrap text-brand-ink">
                          {formatDate(session.date)}
                        </td>
                        <td className="px-4 py-3 font-medium text-ink">
                          {formation?.shortTitle ?? session.label}
                        </td>
                        <td className="px-4 py-3 text-brand-muted">{session.mode}</td>
                        <td className="px-4 py-3 text-brand-muted">
                          {statusLabels[session.statut] ?? 'Inscriptions ouvertes'}
                          {session.statut === 'ouverte' ? `, ${remaining} places` : ''}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm text-brand-muted">
              Les places sont limitées. Les candidatures se font en ligne, puis un entretien est
              organisé avec l’équipe pédagogique.
            </p>
          </div>
        ) : null}
      </Container>
    </section>
  )
}
