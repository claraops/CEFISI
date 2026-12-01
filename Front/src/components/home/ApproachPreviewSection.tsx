import { assets } from '@/config/assets'
import { approachMethod, approachValues } from '@/data/approche'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { ProcessSteps } from '@/components/site/ProcessSteps'

export function ApproachPreviewSection() {
  return (
    <section id="approche" className="scroll-mt-24 py-14 md:py-20">
      <Container className="flex flex-col gap-10">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-start lg:gap-14">
          <div className="flex flex-col gap-6">
            <SectionHeading
              title="Notre approche"
              description={approachMethod.paragraphs[0]}
            />

            <div className="flex flex-col divide-y divide-brand-line">
              {approachValues.map((value) => (
                <div key={value.id} className="py-4 first:pt-0 last:pb-0">
                  <h3 className="text-base font-bold text-ink">{value.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-brand-muted">{value.description}</p>
                </div>
              ))}
            </div>

            <div>
              <ButtonLink to="/approche" variant="secondary">
                En savoir plus sur la pédagogie
              </ButtonLink>
            </div>
          </div>

          <figure className="border border-brand-line bg-brand-surface p-4">
            <img
              src={assets.schema3Axes}
              alt="Schéma des trois axes pédagogiques du CEFISI"
              className="w-full bg-white p-3"
              loading="lazy"
            />
            <figcaption className="mt-3 text-xs leading-5 text-brand-muted">
              Les fondamentaux, la simplicité et l’humain structurent chaque module et chaque
              projet. Le rythme est celui d’un projet agile : besoin, incrément, retour, livraison.
            </figcaption>
          </figure>
        </div>

        <div className="border-t border-brand-line pt-8">
          <h3 className="text-lg font-bold text-ink">Le déroulé d’un projet</h3>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-brand-muted">
            Chaque module suit le même cycle court : comprendre la demande, produire une
            réalisation qui fonctionne, la tester avec l’équipe, puis la présenter.
          </p>
          <ProcessSteps steps={approachMethod.steps} className="mt-6" />
        </div>
      </Container>
    </section>
  )
}
