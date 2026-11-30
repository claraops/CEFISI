import { ArrowRight, HeartHandshake, Layers, Sparkles, Target } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { assets } from '@/config/assets'
import {
  approachCta,
  approachIntro,
  approachMethod,
  approachValues,
  type ApproachValue,
} from '@/data/approche'
import { usePageMeta } from '@/lib/usePageMeta'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { SectionHeading } from '@/components/ui/SectionHeading'

const valueIcons: Record<ApproachValue['id'], LucideIcon> = {
  fundamentals: Layers,
  simplicity: Target,
  human: HeartHandshake,
}

export function ApprochePage() {
  usePageMeta({
    title: 'Notre approche',
    description:
      'Une pédagogie agile, concrète et exigeante : les méthodes agiles, les fondamentaux et l’humain au cœur des formations CEFISI.',
  })

  return (
    <Container className="flex flex-col gap-10 py-6 md:gap-16 md:py-10">
      <PageHeader
        eyebrow="Pédagogie"
        title="Une pédagogie agile, concrète et humaine"
        description={approachIntro}
        breadcrumbs={[{ label: 'Approche' }]}
        actions={
          <ButtonLink to="/formations" variant="inverse" size="lg">
            Voir les formations
            <ArrowRight className="size-4" aria-hidden="true" />
          </ButtonLink>
        }
      >
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-sky-100/85">
            <Sparkles className="size-3.5 text-amber-300" aria-hidden="true" />
            Projets réels dès le premier jour
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-sky-100/85">
            3 mois en centre · 6 mois en entreprise
          </span>
        </div>
      </PageHeader>

      <section className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:gap-14">
        <div className="flex flex-col gap-5">
          <SectionHeading
            eyebrow="La méthode"
            title={approachMethod.title}
            description={approachMethod.paragraphs[0]}
          />
          <p className="text-base leading-7 text-brand-muted">{approachMethod.paragraphs[1]}</p>

          <ol className="mt-2 grid gap-3 sm:grid-cols-2">
            {approachMethod.steps.map((step, index) => (
              <li
                key={step.title}
                className="relative overflow-hidden rounded-2xl border border-brand-line/70 bg-white p-4 shadow-sm"
              >
                <span className="text-[11px] font-bold tracking-[0.16em] text-sky-600 uppercase">
                  Étape {index + 1}
                </span>
                <p className="mt-1 text-sm font-bold text-ink">{step.title}</p>
                <p className="mt-1 text-xs leading-5 text-brand-muted">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="relative">
          <div
            className="absolute -inset-3 rounded-[2.5rem] bg-gradient-to-br from-sky-200/60 via-transparent to-teal-200/50 blur-2xl"
            aria-hidden="true"
          />
          <figure className="bg-deep relative overflow-hidden rounded-[2rem] p-5 shadow-lift md:p-7">
            <div className="bg-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
            <div className="relative flex items-center justify-between gap-3">
              <p className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] text-sky-200 uppercase">
                <Sparkles className="size-3.5" aria-hidden="true" />
                Le schéma des 3 axes
              </p>
              <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white">
                Pédagogie CEFISI
              </span>
            </div>
            <img
              src={assets.schema3Axes}
              alt="Schéma des trois axes pédagogiques du CEFISI"
              className="relative mt-4 w-full rounded-2xl bg-white p-3"
              loading="lazy"
            />
            <figcaption className="relative mt-4 text-xs leading-5 text-sky-100/70">
              Les fondamentaux, la simplicité et l’humain structurent chaque module et chaque projet.
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="flex flex-col gap-8" aria-labelledby="valeurs-approche">
        <SectionHeading
          id="valeurs-approche"
          eyebrow="Nos convictions"
          title="Ce qui guide notre pédagogie"
          description="Trois principes simples, appliqués à chaque promotion et à chaque projet."
        />

        <div className="grid gap-5 md:grid-cols-3">
          {approachValues.map((value, index) => {
            const Icon = valueIcons[value.id]

            return (
              <article
                key={value.id}
                className={[
                  'flex h-full flex-col gap-4 rounded-3xl border border-brand-line/80 bg-white p-6 shadow-soft',
                  index === 1 ? 'animate-rise animate-rise-delay-1' : '',
                  index === 2 ? 'animate-rise animate-rise-delay-2' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-100 to-teal-50 text-sky-700">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <h3 className="text-lg font-bold text-ink">{value.title}</h3>
                <p className="text-sm leading-6 text-brand-muted">{value.description}</p>
              </article>
            )
          })}
        </div>
      </section>

      <section className="bg-deep relative overflow-hidden rounded-[2.5rem] p-6 text-white md:p-10">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-25" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -top-24 right-1/4 size-80 rounded-full bg-teal-400/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-5 md:flex-row md:items-center">
          <div className="flex flex-1 flex-col gap-2">
            <h2 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
              {approachCta.title}
            </h2>
            <p className="max-w-2xl text-sm leading-6 text-sky-100/75">{approachCta.description}</p>
          </div>
          <ButtonLink to="/formations" size="lg" className="md:shrink-0">
            Voir les formations
            <ArrowRight className="size-4" aria-hidden="true" />
          </ButtonLink>
        </div>
      </section>
    </Container>
  )
}
