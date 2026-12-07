import { assets } from '@/config/assets'
import { approachMethod, approachValues } from '@/data/approche'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { ProcessSteps } from '@/components/site/ProcessSteps'

export function ApproachPreviewSection() {
  return (
    <section id="approche" className="scroll-mt-24 py-16 md:py-24">
      <Container className="flex flex-col gap-14">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-16">
          <div className="flex flex-col gap-7">
            <SectionHeading
              title="Notre approche"
              description={approachMethod.paragraphs[0]}
            />

            <div className="flex flex-col gap-5">
              {approachValues.map((value) => (
                <article
                  key={value.id}
                  className="rounded-md border border-brand-line bg-white p-5 shadow-soft"
                >
                  <h3 className="text-base font-bold text-ink">{value.title}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-brand-muted">{value.description}</p>
                </article>
              ))}
            </div>

            <div>
              <ButtonLink to="/approche" variant="secondary">
                En savoir plus sur la pédagogie
              </ButtonLink>
            </div>
          </div>

          <figure className="overflow-hidden rounded-md border border-brand-line bg-brand-surface shadow-card">
            <div className="bg-white p-4">
              <img
                src={assets.schema3Axes}
                alt="Schéma des trois axes pédagogiques du CEFISI"
                className="w-full"
                loading="lazy"
              />
            </div>
            <figcaption className="border-t border-brand-line px-5 py-4 text-sm leading-6 text-brand-muted">
              Les fondamentaux, la simplicité et l’humain structurent chaque module et chaque
              projet. Le rythme est celui d’un projet agile : besoin, incrément, retour, livraison.
            </figcaption>
          </figure>
        </div>

        <div className="rounded-md bg-brand-surface p-6 md:p-8">
          <div className="max-w-3xl">
            <h3 className="text-xl font-bold text-ink md:text-2xl">Le déroulé d’un projet</h3>
            <p className="mt-2 text-sm leading-6 text-brand-muted">
              Chaque module suit le même cycle court : comprendre la demande, produire une
              réalisation qui fonctionne, la tester avec l’équipe, puis la présenter.
            </p>
          </div>
          <ProcessSteps steps={approachMethod.steps} className="mt-8" />
        </div>
      </Container>
    </section>
  )
}
