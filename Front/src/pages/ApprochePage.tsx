import { assets } from '@/config/assets'
import {
  approachCta,
  approachIntro,
  approachMethod,
  approachValues,
} from '@/data/approche'
import { usePageMeta } from '@/lib/usePageMeta'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { ProcessSteps } from '@/components/site/ProcessSteps'

const rhythm = [
  { label: 'En centre', value: '3 mois' },
  { label: 'En entreprise', value: '6 mois' },
  { label: 'Méthode', value: 'Projet agile' },
]

export function ApprochePage() {
  usePageMeta({
    title: 'Notre approche',
    description:
      'Une pédagogie agile, concrète et exigeante : les méthodes agiles, les fondamentaux et l’humain au cœur des formations CEFISI.',
  })

  return (
    <div className="flex flex-col gap-12 pb-14">
      <PageHeader
        title="Notre approche pédagogique"
        description={approachIntro}
        breadcrumbs={[{ label: 'Approche' }]}
        actions={<ButtonLink to="/formations">Voir les formations</ButtonLink>}
      >
        <p className="text-sm text-brand-muted">
          Trois mois en centre, six mois en entreprise.
        </p>
      </PageHeader>

      <Container className="flex flex-col gap-10">
        <dl className="grid gap-px border border-brand-line bg-brand-line sm:grid-cols-3">
          {rhythm.map((item) => (
            <div key={item.label} className="bg-white px-4 py-4">
              <dt className="text-xs text-brand-muted">{item.label}</dt>
              <dd className="mt-1 text-base font-bold text-ink">{item.value}</dd>
            </div>
          ))}
        </dl>

        <div className="grid items-start gap-10 lg:grid-cols-[1fr_1fr] lg:gap-14">
          <div className="flex flex-col gap-5">
            <SectionHeading title={approachMethod.title} description={approachMethod.paragraphs[0]} />
            <p className="text-sm leading-6 text-brand-muted">{approachMethod.paragraphs[1]}</p>

            <div className="border-t border-brand-line pt-5">
              <h2 className="text-lg font-bold text-ink">Le déroulé d’un projet</h2>
              <p className="mt-1 text-sm leading-6 text-brand-muted">
                Chaque module suit le même cycle court, du besoin exprimé à la réalisation
                présentée à l’équipe.
              </p>
              <ProcessSteps steps={approachMethod.steps} columns={2} className="mt-5" />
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
              projet.
            </figcaption>
          </figure>
        </div>
      </Container>

      <Container>
        <section className="flex flex-col gap-6">
          <SectionHeading
            title="Ce qui guide notre pédagogie"
            description="Ces principes sont appliqués à chaque promotion et à chaque projet mené pendant la formation."
          />

          <div className="flex flex-col divide-y divide-brand-line">
            {approachValues.map((value) => (
              <article key={value.id} className="flex flex-col gap-1 py-5 first:pt-0 last:pb-0">
                <h3 className="text-base font-bold text-ink">{value.title}</h3>
                <p className="max-w-3xl text-sm leading-6 text-brand-muted">{value.description}</p>
              </article>
            ))}
          </div>
        </section>
      </Container>

      <Container>
        <section className="flex flex-col gap-4 border border-brand-line bg-brand-surface p-6 md:flex-row md:items-center md:justify-between md:p-8">
          <div>
            <h2 className="text-xl font-bold text-ink">{approachCta.title}</h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-brand-muted">
              {approachCta.description}
            </p>
          </div>
          <ButtonLink to="/formations" className="md:shrink-0">
            Voir les formations
          </ButtonLink>
        </section>
      </Container>
    </div>
  )
}
