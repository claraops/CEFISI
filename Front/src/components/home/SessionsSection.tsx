import { ArrowRight, CalendarDays, CheckCircle2, MapPin, Users } from 'lucide-react'
import { usePublishedFormations, usePublishedSessions } from '@/lib/content'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { FormationCard } from '@/components/formations/FormationCard'

const statusStyles: Record<string, { label: string; className: string }> = {
  ouverte: { label: 'Inscriptions ouvertes', className: 'bg-teal-100 text-teal-800' },
  complete: { label: 'Complet', className: 'bg-rose-100 text-rose-700' },
  bientot: { label: 'Bientôt', className: 'bg-amber-100 text-amber-800' },
}

function sessionDateParts(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return { day: '—', month: '' }
  }

  return {
    day: date.toLocaleDateString('fr-FR', { day: '2-digit' }),
    month: date.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', ''),
  }
}

export function SessionsSection() {
  const formations = usePublishedFormations()
  const sessions = usePublishedSessions()
  const highlighted = formations.filter((formation) => formation.featured).slice(0, 3)
  const cards = highlighted.length > 0 ? highlighted : formations.slice(0, 3)

  return (
    <section id="formations" className="scroll-mt-28 py-16 md:py-24">
      <Container className="flex flex-col gap-10">
        <SectionHeading
          eyebrow="Nos formations"
          title="Des parcours courts, exigeants et orientés emploi"
          description="Des certifications RNCP reconnues par les entreprises, construites autour de projets réels et d’un accompagnement individualisé."
          actions={
            <ButtonLink to="/formations" variant="secondary">
              Tout le catalogue
              <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          }
        />

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {cards.map((formation, index) => (
            <div
              key={formation.slug}
              className={[
                'animate-rise h-full',
                index === 1 ? 'animate-rise-delay-1' : '',
                index === 2 ? 'animate-rise-delay-2' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <FormationCard formation={formation} index={index} />
            </div>
          ))}
        </div>

        {sessions.length > 0 ? (
          <div className="rounded-[2rem] border border-brand-line bg-brand-surface p-5 md:p-7">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[11px] font-bold tracking-[0.18em] text-sky-700 uppercase">
                  Calendrier
                </p>
                <h3 className="mt-1 text-xl font-bold tracking-tight text-ink">
                  Prochaines rentrées
                </h3>
              </div>
              <p className="text-sm text-brand-muted">
                Les places sont limitées : anticipez votre candidature.
              </p>
            </div>

            <div className="mt-5 grid gap-3 lg:grid-cols-3">
              {sessions.slice(0, 3).map((session) => {
                const formation = formations.find((item) => item.slug === session.formationSlug)
                const { day, month } = sessionDateParts(session.date)
                const status = statusStyles[session.statut] ?? statusStyles.ouverte
                const remaining = Math.max(0, session.places - session.inscrits)

                return (
                  <article
                    key={session.id}
                    className="flex gap-4 rounded-2xl border border-white bg-white p-4 shadow-sm transition hover:shadow-md"
                  >
                    <div className="flex size-16 shrink-0 flex-col items-center justify-center rounded-xl bg-gradient-to-br from-sky-600 to-cyan-500 text-white">
                      <span className="text-xl leading-none font-extrabold">{day}</span>
                      <span className="mt-0.5 text-[10px] font-bold uppercase">{month}</span>
                    </div>
                    <div className="flex min-w-0 flex-col gap-1.5">
                      <span className={`w-fit rounded-full px-2 py-0.5 text-[10px] font-bold ${status.className}`}>
                        {status.label}
                      </span>
                      <h4 className="truncate text-sm font-bold text-ink">
                        {formation?.shortTitle ?? session.label}
                      </h4>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-brand-muted">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3" aria-hidden="true" />
                          {session.mode}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="size-3" aria-hidden="true" />
                          {session.statut === 'bientot' ? 'Liste d’attente' : `${remaining} places`}
                        </span>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-brand-muted">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="size-4 text-teal-600" aria-hidden="true" />
                Financement CPF, OPCO et France Travail
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-4 text-sky-600" aria-hidden="true" />
                Réunion d’information le 12 décembre
              </span>
            </div>
          </div>
        ) : null}
      </Container>
    </section>
  )
}
