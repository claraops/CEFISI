import { assets } from '@/config/assets'
import { usePublicSettings } from '@/lib/publicSettings'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'

export function StatsSection() {
  const settings = usePublicSettings()
  const keyStats = settings.data?.keyFigures ?? []

  if (settings.status === 'ready' && keyStats.length === 0) {
    return null
  }

  return (
    <section id="chiffres-cles" className="scroll-mt-24 bg-ink py-10 text-white md:py-12">
      <Container className="flex flex-col gap-8">
        <SectionHeading
          inverted
          title="Résultats des promotions"
          description="Les parcours sont suivis après la sortie de formation. Les chiffres ci-dessous proviennent des enquêtes menées par le CEFISI auprès des diplômés."
        />

        <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-start lg:gap-12">
          <dl className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
            {settings.status === 'loading'
              ? Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="border-t border-white/20 pt-5"
                    role="status"
                    aria-label="Chargement des chiffres clés"
                  >
                    <div className="skeleton h-12 w-2/3 bg-white/15" />
                    <div className="skeleton mt-3 h-4 w-full bg-white/15" />
                  </div>
                ))
              : null}
            {settings.status === 'error' ? (
              <p role="alert" className="text-sm text-white/80 sm:col-span-2">
                Les chiffres clés sont momentanément indisponibles.
              </p>
            ) : null}
            {keyStats.map((stat) => (
              <div key={`${stat.label}-${stat.detail}`} className="border-t border-white/20 pt-5">
                <dd className="text-4xl font-bold tracking-tight md:text-5xl">{stat.value}</dd>
                <dt className="mt-2 text-sm leading-6 text-white/80">{stat.label}</dt>
                <p className="mt-1 text-xs text-white/50">{stat.detail}</p>
              </div>
            ))}
          </dl>

          <figure className="overflow-hidden rounded-md bg-white p-3 shadow-lift">
            <img
              src={assets.analyseInsertion}
              alt="Analyse de l'insertion des diplômés après formation"
              className="h-auto w-full rounded bg-white object-contain"
              loading="lazy"
            />
            <figcaption className="px-2 pt-3 pb-1 text-xs leading-5 text-brand-muted">
              Analyse de l’insertion après formation, promotion 2022. Les parcours sont suivis
              pendant six mois après la sortie.
            </figcaption>
          </figure>
        </div>
      </Container>
    </section>
  )
}
