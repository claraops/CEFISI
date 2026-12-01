import { assets } from '@/config/assets'
import { env } from '@/config/env'
import { usePublishedFormations } from '@/lib/content'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'

export function Hero() {
  const formations = usePublishedFormations()
  const nextFormation = formations.find((formation) => formation.status === 'open') ?? formations[0]

  return (
    <section id="accueil" className="bg-ink text-white">
      <Container className="py-12 md:py-16">
        <div className="flex max-w-4xl flex-col gap-6">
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

        <dl className="mt-10 grid gap-6 border-t border-white/20 pt-6 sm:grid-cols-2 lg:grid-cols-4">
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
