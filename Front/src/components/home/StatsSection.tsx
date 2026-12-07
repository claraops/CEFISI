import { assets } from '@/config/assets'
import { keyStats } from '@/data/home'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'

export function StatsSection() {
  return (
    <section id="chiffres-cles" className="scroll-mt-24 bg-ink py-16 text-white md:py-24">
      <Container className="flex flex-col gap-10">
        <SectionHeading
          inverted
          title="Résultats des promotions"
          description="Les parcours sont suivis après la sortie de formation. Les chiffres ci-dessous proviennent des enquêtes menées par le CEFISI auprès des diplômés."
        />

        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-start lg:gap-16">
          <dl className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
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
