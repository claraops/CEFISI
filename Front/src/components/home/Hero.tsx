import { Link } from 'react-router-dom'
import { assets } from '@/config/assets'
import { env } from '@/config/env'
import { usePublishedFormations, usePublishedSessions } from '@/lib/content'
import { formatDate } from '@/lib/format'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'

export function Hero() {
  const formations = usePublishedFormations()
  const sessions = usePublishedSessions()
  const nextFormation = formations.find((formation) => formation.status === 'open') ?? formations[0]
  const nextSessions = sessions.slice(0, 3)

  return (
    <section id="accueil" className="bg-ink text-white">
      <Container className="grid gap-10 py-12 md:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-14">
        <div className="flex flex-col gap-6">
          <h1 className="text-[2.2rem] leading-[1.1] font-bold sm:text-5xl">
            Se former aux métiers de l’informatique d’entreprise
          </h1>
          <p className="max-w-2xl text-base leading-7 text-white/75 md:text-lg md:leading-8">
            Le CEFISI propose des formations courtes et modulaires en gestion de projet, pilotage
            des systèmes d’information, développement, No Code et Blockchain. Les parcours sont
            accessibles en reconversion et éligibles aux dispositifs de financement.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={env.candidatureUrl} size="lg">
              Candidater
            </ButtonLink>
            <ButtonLink to="/formations" variant="inverse" size="lg">
              Voir les formations
            </ButtonLink>
          </div>
        </div>

        <aside className="border border-white/15 bg-white p-5 text-ink">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-base font-bold text-ink">Prochaines rentrées</h2>
            <Link to="/formations" className="text-xs font-medium text-primary hover:underline">
              Catalogue
            </Link>
          </div>

          {nextSessions.length > 0 ? (
            <ul className="mt-4 divide-y divide-brand-line border-y border-brand-line">
              {nextSessions.map((session) => {
                const formation = formations.find(
                  (item) => item.slug === session.formationSlug,
                )
                const remaining = Math.max(0, session.places - session.inscrits)
                const availability =
                  session.statut === 'ouverte'
                    ? `${remaining} ${remaining > 1 ? 'places restantes' : 'place restante'}`
                    : session.statut === 'complete'
                      ? 'Complet'
                      : 'Liste d’attente'

                return (
                  <li key={session.id}>
                    <Link
                      to={formation ? `/formations/${formation.slug}` : '/formations'}
                      className="flex flex-col gap-0.5 py-3 hover:bg-brand-surface"
                    >
                      <span className="text-xs text-brand-muted">{formatDate(session.date)}</span>
                      <span className="text-sm font-medium text-ink">
                        {formation?.shortTitle ?? session.label}
                      </span>
                      <span className="text-xs text-brand-muted">
                        {session.mode}, {availability}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="mt-4 text-sm leading-6 text-brand-muted">
              Le calendrier des prochaines rentrées est en cours de mise à jour. Contactez
              l’équipe pour connaître les dates d’ouverture.
            </p>
          )}

          <p className="mt-3 text-xs leading-5 text-brand-muted">
            Les places sont limitées. La candidature en ligne est suivie d’un entretien avec
            l’équipe pédagogique.
          </p>
        </aside>

        <dl className="grid gap-6 border-t border-white/20 pt-6 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-4">
          <div>
            <dt className="text-xs text-white/55">Prochaine rentrée</dt>
            <dd className="mt-1 text-sm font-medium text-white">
              {nextFormation?.nextSession ?? '26 octobre 2026'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-white/55">Certification</dt>
            <dd className="mt-1 text-sm font-medium text-white">RNCP niveaux 6 et 7</dd>
          </div>
          <div>
            <dt className="text-xs text-white/55">Lieu</dt>
            <dd className="mt-1 text-sm font-medium text-white">Créteil, métro ligne 8</dd>
          </div>
          <div>
            <dt className="text-xs text-white/55">Financement</dt>
            <dd className="mt-1 text-sm font-medium text-white">CPF, OPCO, France Travail</dd>
          </div>
        </dl>
      </Container>

      <div className="border-t border-white/15 bg-white">
        <Container className="flex flex-wrap items-center gap-6 py-4">
          <span className="text-xs font-medium text-brand-muted">Organisme certifié</span>
          <img
            src={assets.qualiopi}
            alt="Qualiopi"
            className="h-7 w-auto object-contain"
            loading="lazy"
          />
          <img
            src={assets.franceTravail}
            alt="France Travail"
            className="h-7 w-auto object-contain"
            loading="lazy"
          />
          <img
            src={assets.regionIleDeFrance}
            alt="Région Île-de-France"
            className="h-7 w-auto object-contain"
            loading="lazy"
          />
        </Container>
      </div>
    </section>
  )
}
