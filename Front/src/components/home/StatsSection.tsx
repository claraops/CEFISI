import { assets } from '@/config/assets'
import { keyStats } from '@/data/home'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'

export function StatsSection() {
  return (
    <section id="chiffres-cles" className="scroll-mt-24 bg-brand-surface py-14 md:py-20">
      <Container className="flex flex-col gap-8">
        <SectionHeading
          title="Résultats des promotions"
          description="Les parcours sont suivis après la sortie de formation. Les chiffres ci-dessous proviennent des enquêtes menées par le CEFISI auprès des diplômés."
        />

        <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-start">
          <dl className="grid gap-6 sm:grid-cols-2">
            {keyStats.map((stat) => (
              <div key={`${stat.label}-${stat.detail}`} className="border-t border-brand-line pt-4">
                <dd className="text-3xl font-bold text-ink">{stat.value}</dd>
                <dt className="mt-1 text-sm leading-5 text-brand-muted">{stat.label}</dt>
                <p className="mt-1 text-xs text-brand-muted">{stat.detail}</p>
              </div>
            ))}
          </dl>

          <figure className="border border-brand-line bg-white p-4">
            <img
              src={assets.insertion2022}
              alt="Analyse de l'insertion des diplômés après formation"
              className="h-auto w-full object-contain"
              loading="lazy"
            />
            <figcaption className="mt-3 text-xs leading-5 text-brand-muted">
              Analyse de l’insertion après formation, promotion 2022. Les parcours sont suivis
              pendant six mois après la sortie.
            </figcaption>
          </figure>
        </div>
      </Container>
    </section>
  )
}
