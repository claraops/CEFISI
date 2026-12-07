import { Link } from 'react-router-dom'
import { env } from '@/config/env'
import { usePublishedFormations, usePublishedSessions } from '@/lib/content'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'

function sessionDateParts(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return { day: '—', month: '' }
  }

  return {
    day: new Intl.DateTimeFormat('fr-FR', { day: '2-digit' }).format(date),
    month: new Intl.DateTimeFormat('fr-FR', { month: 'short' })
      .format(date)
      .replace('.', ''),
  }
}

function availabilityLabel(statut: string, remaining: number) {
  if (statut === 'complete') {
    return 'Complet'
  }

  if (statut === 'bientot') {
    return 'Liste d’attente'
  }

  return `${remaining} ${remaining > 1 ? 'places restantes' : 'place restante'}`
}

export function Hero() {
  const formations = usePublishedFormations()
  const sessions = usePublishedSessions()
  const nextSessions = sessions.slice(0, 3)

  return (
    <section id="accueil" className="bg-ink text-white">
      <Container className="grid gap-12 py-14 md:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
        <div className="flex flex-col gap-7">
          <h1 className="text-4xl leading-[1.06] font-bold tracking-tight sm:text-5xl lg:text-[3.4rem]">
            Se former aux métiers de l’informatique d’entreprise
          </h1>
          <p className="max-w-xl text-base leading-8 text-white/75 md:text-lg">
            Le CEFISI propose des formations courtes et modulaires en gestion de projet, pilotage
            des systèmes d’information, développement, No Code et Blockchain. Les parcours sont
            accessibles en reconversion et éligibles aux dispositifs de financement.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={env.candidatureUrl} size="lg">
              Candidater
            </ButtonLink>
            <ButtonLink to="/formations" variant="inverse" size="lg">
              Découvrir les formations
            </ButtonLink>
          </div>

          <dl className="grid grid-cols-2 gap-x-8 gap-y-5 border-t border-white/15 pt-6 sm:grid-cols-4">
            <div>
              <dt className="text-xs text-white/50">Certification</dt>
              <dd className="mt-1 text-sm font-semibold text-white">RNCP 6 et 7</dd>
            </div>
            <div>
              <dt className="text-xs text-white/50">Rythme</dt>
              <dd className="mt-1 text-sm font-semibold text-white">3 + 6 mois</dd>
            </div>
            <div>
              <dt className="text-xs text-white/50">Lieu</dt>
              <dd className="mt-1 text-sm font-semibold text-white">Créteil, métro 8</dd>
            </div>
            <div>
              <dt className="text-xs text-white/50">Financement</dt>
              <dd className="mt-1 text-sm font-semibold text-white">CPF, OPCO</dd>
            </div>
          </dl>
        </div>

        <aside className="lg:pl-4">
          <div className="overflow-hidden rounded-md border border-white/10 bg-white text-ink shadow-lift">
            <div className="flex items-center justify-between gap-4 border-b border-brand-line bg-brand-surface px-5 py-4">
              <h2 className="text-base font-bold text-ink">Prochaines rentrées</h2>
              <Link
                to="/formations"
                className="text-xs font-semibold text-primary hover:underline"
              >
                Catalogue
              </Link>
            </div>

            {nextSessions.length > 0 ? (
              <ul className="divide-y divide-brand-line">
                {nextSessions.map((session) => {
                  const formation = formations.find(
                    (item) => item.slug === session.formationSlug,
                  )
                  const remaining = Math.max(0, session.places - session.inscrits)
                  const dateParts = sessionDateParts(session.date)

                  return (
                    <li key={session.id}>
                      <Link
                        to={formation ? `/formations/${formation.slug}` : '/formations'}
                        className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-brand-surface"
                      >
                        <time
                          dateTime={session.date}
                          className="flex w-14 shrink-0 flex-col items-center rounded bg-brand-surface py-2 text-center group-hover:bg-white"
                        >
                          <span className="text-lg leading-none font-bold text-ink">
                            {dateParts.day}
                          </span>
                          <span className="mt-1 text-[11px] font-semibold tracking-wide text-brand-muted uppercase">
                            {dateParts.month}
                          </span>
                        </time>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-ink">
                            {formation?.shortTitle ?? session.label}
                          </span>
                          <span className="mt-0.5 block text-xs text-brand-muted">
                            {session.mode}, {availabilityLabel(session.statut, remaining)}
                          </span>
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="px-5 py-6 text-sm leading-6 text-brand-muted">
                Le calendrier des prochaines rentrées est en cours de mise à jour. Contactez
                l’équipe pour connaître les dates d’ouverture.
              </p>
            )}

            <div className="border-t border-brand-line bg-brand-surface px-5 py-3">
              <p className="text-xs leading-5 text-brand-muted">
                Les places sont limitées. La candidature en ligne est suivie d’un entretien avec
                l’équipe pédagogique.
              </p>
            </div>
          </div>
        </aside>
      </Container>
    </section>
  )
}
