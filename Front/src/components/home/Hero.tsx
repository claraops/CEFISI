import { CalendarDays } from 'lucide-react'
import { Link } from 'react-router-dom'
import { assets } from '@/config/assets'
import { env } from '@/config/env'
import { api } from '@/lib/api'
import { sessionStatusLabel, type ApiNextSession } from '@/lib/home'
import { usePublicSettings } from '@/lib/publicSettings'
import { useAsync } from '@/lib/useAsync'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'

function sessionDateParts(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return { day: '—', month: '' }
  }

  return {
    day: new Intl.DateTimeFormat('fr-FR', { day: '2-digit' }).format(date),
    month: new Intl.DateTimeFormat('fr-FR', { month: 'short' }).format(date).replace('.', ''),
  }
}

const loadNextSessions = () => api.get<ApiNextSession[]>('/sessions/next?limit=3')

const heroFacts = [
  { label: 'Certification', value: 'RNCP 6 et 7' },
  { label: 'Rythme', value: '3 + 6 mois' },
  { label: 'Lieu', value: 'Créteil, métro 8' },
  { label: 'Financement', value: 'CPF, OPCO' },
]

export function Hero() {
  const sessions = useAsync(loadNextSessions)
  const settings = usePublicSettings()
  const applicationUrl = settings.data?.applicationUrl || env.candidatureUrl
  const nextSessions = sessions.data ?? []

  return (
    <section id="accueil" className="relative isolate overflow-hidden bg-ink text-white">
      <img
        src={assets.campusRentree}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 -z-30 h-full w-full object-cover object-center"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-[#08222f]/55" />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,#08222f_0%,rgba(8,34,47,0.94)_34%,rgba(8,34,47,0.66)_64%,rgba(8,34,47,0.28)_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-[linear-gradient(180deg,transparent,rgba(8,34,47,0.72))]"
      />

      <Container className="relative grid gap-12 py-14 sm:py-16 md:py-20 lg:grid-cols-[1.08fr_0.92fr] lg:items-stretch lg:gap-14 lg:py-24">
        <div className="flex flex-col justify-center gap-8">
          <div className="flex flex-col gap-5">
            <h1 className="max-w-2xl text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl lg:text-[3.45rem]">
              Se former aux métiers de l’informatique d’entreprise
            </h1>
            <p className="max-w-xl text-base leading-8 text-white/80 md:text-lg">
              Le CEFISI propose des formations courtes et modulaires en gestion de projet, pilotage
              des systèmes d’information, développement, No Code et Blockchain. Les parcours sont
              accessibles en reconversion et éligibles aux dispositifs de financement.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <ButtonLink href={applicationUrl} variant="light" size="lg" className="min-w-48">
              Candidater
            </ButtonLink>
            <ButtonLink to="/formations" variant="inverse" size="lg">
              Découvrir les formations
            </ButtonLink>
          </div>

          <p className="text-sm leading-6 text-white/65">
            Reconversion, alternance ou montée en compétences : un parcours adapté à votre projet.
          </p>

          <dl className="grid max-w-2xl grid-cols-2 gap-px overflow-hidden rounded-md border border-white/15 bg-white/15 sm:grid-cols-4">
            {heroFacts.map((fact) => (
              <div key={fact.label} className="bg-[#0b2d40]/75 px-4 py-3.5 backdrop-blur-sm">
                <dt className="text-[11px] font-medium text-white/55">{fact.label}</dt>
                <dd className="mt-1 text-sm font-semibold text-white">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <aside className="flex">
          <div className="flex w-full flex-col overflow-hidden rounded-md border border-white/25 bg-white text-ink shadow-lift">
            <div className="flex items-center justify-between gap-4 bg-ink-2 px-5 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <CalendarDays className="size-4 text-white/70" aria-hidden="true" />
                <h2 className="text-sm font-bold">Prochaines rentrées</h2>
              </div>
              <Link
                to="/formations"
                className="text-xs font-semibold text-white/75 transition-colors hover:text-white hover:underline"
              >
                Catalogue
              </Link>
            </div>

            {sessions.status === 'loading' ? (
              <div
                className="flex flex-1 flex-col gap-3 px-5 py-4"
                role="status"
                aria-label="Chargement des rentrées"
              >
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="skeleton h-14 w-full" />
                ))}
              </div>
            ) : null}

            {sessions.status === 'error' ? (
              <div
                role="alert"
                className="flex flex-1 flex-col items-start gap-2 px-5 py-6 text-sm text-brand-muted"
              >
                <p>Les prochaines rentrées sont momentanément indisponibles.</p>
                <button
                  type="button"
                  onClick={sessions.retry}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Réessayer
                </button>
              </div>
            ) : null}

            {sessions.status === 'ready' && nextSessions.length > 0 ? (
              <ul className="flex flex-1 flex-col divide-y divide-brand-line">
                {nextSessions.map((session) => {
                  const dateParts = sessionDateParts(session.startDate)

                  return (
                    <li key={session.id} className="flex-1">
                      <Link
                        to={`/formations/${session.training.slug}`}
                        className="group flex h-full items-center gap-4 px-5 py-4 transition-colors hover:bg-brand-surface"
                      >
                        <time
                          dateTime={session.startDate}
                          className="flex w-14 shrink-0 flex-col items-center rounded border border-brand-line bg-brand-surface py-2 text-center transition-colors group-hover:border-white group-hover:bg-white"
                        >
                          <span className="text-lg leading-none font-bold text-ink">
                            {dateParts.day}
                          </span>
                          <span className="mt-1 text-[11px] font-semibold tracking-wide text-brand-muted uppercase">
                            {dateParts.month}
                          </span>
                        </time>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-ink transition-colors group-hover:text-primary">
                            {session.training.title}
                          </span>
                          <span className="mt-0.5 block text-xs text-brand-muted">
                            {session.location ?? 'Lieu à préciser'},{' '}
                            {sessionStatusLabel(session.status)}
                          </span>
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            ) : null}

            {sessions.status === 'ready' && nextSessions.length === 0 ? (
              <p className="flex-1 px-5 py-6 text-sm leading-6 text-brand-muted">
                Aucune rentrée n’est programmée pour le moment. Contactez l’équipe pour connaître
                les prochaines dates d’ouverture.
              </p>
            ) : null}

            <div className="border-t border-brand-line bg-brand-surface px-5 py-3.5">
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
