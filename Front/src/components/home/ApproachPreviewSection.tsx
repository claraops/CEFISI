import { ArrowRight, HeartHandshake, Layers, Sparkles, Target } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { assets } from '@/config/assets'
import { approachMethod, approachValues, type ApproachValue } from '@/data/approche'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'

const valueIcons: Record<ApproachValue['id'], LucideIcon> = {
  fundamentals: Layers,
  simplicity: Target,
  human: HeartHandshake,
}

export function ApproachPreviewSection() {
  return (
    <section id="approche" className="scroll-mt-28 py-16 md:py-24">
      <Container className="grid items-center gap-12 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-16">
        <div className="relative">
          <div
            className="absolute -inset-3 rounded-[2.5rem] bg-gradient-to-br from-sky-200/60 via-transparent to-teal-200/50 blur-2xl"
            aria-hidden="true"
          />
          <div className="relative overflow-hidden rounded-[2rem] bg-deep p-5 shadow-lift md:p-7">
            <div className="bg-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
            <div className="relative flex items-center justify-between gap-3">
              <p className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] text-sky-200 uppercase">
                <Sparkles className="size-3.5" aria-hidden="true" />
                Le rythme d’un projet agile
              </p>
              <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white">
                2026
              </span>
            </div>
            <img
              src={assets.schema3Axes}
              alt="Schéma des trois axes pédagogiques du CEFISI"
              className="relative mt-4 w-full rounded-2xl bg-white p-3"
              loading="lazy"
            />
            <div className="relative mt-4 grid gap-2 sm:grid-cols-2">
              {approachMethod.steps.map((step, index) => (
                <div
                  key={step.title}
                  className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5"
                >
                  <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-sky-400/20 text-[11px] font-bold text-sky-200">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-white">{step.title}</p>
                    <p className="text-[10px] leading-4 text-sky-100/60">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="absolute -bottom-6 -right-3 z-10 rounded-2xl border border-white bg-white p-4 shadow-lift sm:-right-6">
            <p className="text-[10px] font-bold tracking-[0.14em] text-slate-400 uppercase">
              Un parcours complet
            </p>
            <p className="mt-1 text-2xl font-extrabold tracking-tight text-ink">
              3 <span className="text-sm font-semibold text-brand-muted">mois en centre</span>
            </p>
            <p className="text-xl font-extrabold tracking-tight text-sky-600">
              + 6 <span className="text-sm font-semibold text-brand-muted">en entreprise</span>
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-7">
          <SectionHeading
            eyebrow="Notre approche"
            title="Des méthodes agiles dès le premier jour"
            description={approachMethod.paragraphs[0]}
          />

          <div className="flex flex-col gap-4">
            {approachValues.map((value) => {
              const Icon = valueIcons[value.id]
              return (
                <div key={value.id} className="flex gap-4 rounded-2xl border border-brand-line/70 bg-white p-4 shadow-sm">
                  <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-100 to-teal-50 text-sky-700">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-ink">{value.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-brand-muted">{value.description}</p>
                  </div>
                </div>
              )
            })}
          </div>

          <div>
            <ButtonLink to="/approche" variant="secondary">
              Découvrir notre pédagogie
              <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  )
}
