import { ArrowRight, HeartHandshake, Layers, Target } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import {
  approachCta,
  approachIntro,
  approachMethod,
  approachValues,
  type ApproachValue,
} from '@/data/approche'
import { usePageMeta } from '@/lib/usePageMeta'
import { ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'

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
    <Container className="flex flex-col gap-10 py-8 md:gap-14 md:py-12">
      <PageHeader
        eyebrow="Pédagogie"
        title="Notre approche pédagogique"
        description={approachIntro}
        breadcrumbs={[{ label: 'Approche' }]}
      />

      <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
        <div className="flex flex-col gap-4">
          <h2 className="text-[22px] leading-[30px] font-semibold text-base-content">
            {approachMethod.title}
          </h2>
          {approachMethod.paragraphs.map((paragraph) => (
            <p key={paragraph} className="text-base leading-6 text-muted">
              {paragraph}
            </p>
          ))}
        </div>

        <Card className="flex flex-col gap-4 bg-base-200 p-6">
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            Le rythme d’un projet agile
          </p>
          <ol className="flex flex-col gap-3">
            {approachMethod.steps.map((step, index) => (
              <li key={step.title} className="flex gap-3">
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-base-100 text-sm font-semibold text-primary">
                  {index + 1}
                </span>
                <div className="flex flex-col gap-0.5">
                  <p className="text-sm leading-5 font-medium text-base-content">{step.title}</p>
                  <p className="text-sm leading-5 text-muted">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </Card>
      </section>

      <section className="flex flex-col gap-5" aria-labelledby="valeurs-approche">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            Nos convictions
          </p>
          <h2
            id="valeurs-approche"
            className="text-2xl leading-9 font-semibold text-base-content md:text-[28px]"
          >
            Ce qui guide notre pédagogie
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {approachValues.map((value, index) => {
            const Icon = valueIcons[value.id]

            return (
              <Card
                key={value.id}
                className={[
                  'flex flex-col gap-3 p-6',
                  index === 1 ? 'animate-rise animate-rise-delay-1' : '',
                  index === 2 ? 'animate-rise animate-rise-delay-2' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <span className="inline-flex size-10 items-center justify-center rounded-[8px] bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="text-base leading-6 font-semibold text-base-content">
                  {value.title}
                </h3>
                <p className="text-sm leading-5 text-muted">{value.description}</p>
              </Card>
            )
          })}
        </div>
      </section>

      <Card className="flex flex-col gap-4 bg-base-200 p-6 md:flex-row md:items-center lg:p-8">
        <div className="flex flex-1 flex-col gap-2">
          <h2 className="text-[22px] leading-[30px] font-semibold text-base-content">
            {approachCta.title}
          </h2>
          <p className="text-base leading-6 text-muted">{approachCta.description}</p>
        </div>
        <ButtonLink to="/formations" className="md:shrink-0">
          Voir les formations
          <ArrowRight className="size-4" aria-hidden="true" />
        </ButtonLink>
      </Card>
    </Container>
  )
}
