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
    <div className="flex flex-col pb-12">
      <PageHeader
        title="Notre approche pédagogique"
        description={approachIntro}
        breadcrumbs={[{ label: 'Approche' }]}
        actions={
          <ButtonLink to="/formations" variant="light">
            Voir les formations
          </ButtonLink>
        }
      >
        <p className="text-sm text-white/60">Trois mois en centre, six mois en entreprise.</p>
      </PageHeader>

      <div className="bg-brand-surface py-8 md:py-12">
        <Container className="flex flex-col gap-8">
          <dl className="grid gap-px overflow-hidden rounded-md border border-brand-line bg-brand-line shadow-card sm:grid-cols-3">
            {rhythm.map((item) => (
              <div key={item.label} className="bg-white px-6 py-5">
                <dt className="text-xs text-brand-muted">{item.label}</dt>
                <dd className="mt-1.5 text-xl font-bold text-ink">{item.value}</dd>
              </div>
            ))}
          </dl>

          <div className="grid items-start gap-8 lg:grid-cols-[1fr_1fr] lg:gap-10">
            <div className="flex flex-col gap-5">
              <SectionHeading
                title={approachMethod.title}
                description={approachMethod.paragraphs[0]}
              />
              <p className="text-sm leading-7 text-brand-muted">{approachMethod.paragraphs[1]}</p>

              <div className="rounded-md border border-brand-line bg-white p-5 shadow-card">
                <h2 className="text-lg font-bold text-ink">Le déroulé d’un projet</h2>
                <p className="mt-1.5 text-sm leading-6 text-brand-muted">
                  Chaque module suit le même cycle court, du besoin exprimé à la réalisation
                  présentée à l’équipe.
                </p>
                <ProcessSteps steps={approachMethod.steps} columns={2} className="mt-6" />
              </div>
            </div>

            <figure className="overflow-hidden rounded-md border border-brand-line bg-white shadow-card">
              <div className="p-4">
                <img
                  src={assets.schema3Axes}
                  alt="Schéma des trois axes pédagogiques du CEFISI"
                  className="w-full"
                  loading="lazy"
                />
              </div>
              <figcaption className="border-t border-brand-line px-5 py-4 text-sm leading-6 text-brand-muted">
                Les fondamentaux, la simplicité et l’humain structurent chaque module et chaque
                projet.
              </figcaption>
            </figure>
          </div>

          <section className="flex flex-col gap-6">
            <SectionHeading
              title="Ce qui guide notre pédagogie"
              description="Ces principes sont appliqués à chaque promotion et à chaque projet mené pendant la formation."
            />

            <div className="grid gap-5 md:grid-cols-3">
              {approachValues.map((value) => (
                <article
                  key={value.id}
                  className="flex flex-col gap-2 rounded-md border border-brand-line bg-white p-6 shadow-soft"
                >
                  <h3 className="text-base font-bold text-ink">{value.title}</h3>
                  <p className="text-sm leading-6 text-brand-muted">{value.description}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-5 rounded-md bg-ink p-6 text-white shadow-lift md:flex-row md:items-center md:justify-between md:p-8">
            <div className="max-w-2xl">
              <h2 className="text-xl font-bold text-white md:text-2xl">{approachCta.title}</h2>
              <p className="mt-1.5 text-sm leading-6 text-white/70">{approachCta.description}</p>
            </div>
            <ButtonLink to="/formations" variant="light" className="md:shrink-0">
              Voir les formations
            </ButtonLink>
          </section>
        </Container>
      </div>
    </div>
  )
}
