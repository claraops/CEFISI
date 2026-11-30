import { ArrowRight, Check, ShieldCheck, Wallet } from 'lucide-react'
import { assets } from '@/config/assets'
import { certificationLabels, funding } from '@/data/home'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'

export function FundingSection() {
  return (
    <section id="financement" className="scroll-mt-28 py-16 md:py-24">
      <Container className="flex flex-col gap-10">
        <SectionHeading
          eyebrow="Financement"
          title="Votre formation peut être prise en charge"
          description="Plusieurs dispositifs financent tout ou partie du parcours. Notre équipe vous aide à identifier le bon montage et à constituer votre dossier."
          actions={
            <ButtonLink to="/contact" variant="secondary">
              Étudier mon financement
              <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          }
        />

        <div className="grid gap-5 lg:grid-cols-2">
          <div className="bg-deep relative overflow-hidden rounded-[2rem] p-6 text-white md:p-8">
            <div className="bg-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
            <div className="pointer-events-none absolute -top-20 -right-12 size-64 rounded-full bg-sky-400/25 blur-3xl" aria-hidden="true" />
            <div className="relative flex flex-col gap-5">
              <span className="inline-flex size-11 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-sky-200">
                <Wallet className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[11px] font-bold tracking-[0.16em] text-sky-200 uppercase">
                  Coût de la formation
                </p>
                <p className="mt-2 text-4xl font-extrabold tracking-[-0.04em] text-white md:text-5xl">
                  {funding.amount}
                </p>
                <p className="mt-1 text-sm text-sky-100/65">{funding.amountWithTax}</p>
              </div>
              <p className="max-w-lg text-sm leading-6 text-sky-100/75">{funding.description}</p>
              <div className="mt-auto flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-white px-3 py-2">
                  <img src={assets.franceTravail} alt="France Travail" className="h-7 w-auto object-contain" loading="lazy" />
                </span>
                <span className="rounded-lg bg-white px-3 py-2">
                  <img src={assets.regionIleDeFrance} alt="Région Île-de-France" className="h-7 w-auto object-contain" loading="lazy" />
                </span>
                <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white">
                  CPF · OPCO · Transitions Pro
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-5 rounded-[2rem] border border-brand-line bg-white p-6 shadow-soft md:p-8">
            <span className="inline-flex size-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <ShieldCheck className="size-5" aria-hidden="true" />
            </span>
            <h3 className="text-2xl font-bold tracking-tight text-ink">
              Des formations reconnues et de haut niveau
            </h3>
            <ul className="flex flex-col gap-3">
              {funding.recognition.map((item) => (
                <li key={item} className="flex gap-2.5 text-sm leading-6 text-brand-muted">
                  <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-700">
                    <Check className="size-3.5" aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-auto flex flex-wrap items-center gap-4 border-t border-brand-line pt-5">
              {certificationLabels.map((label) => (
                <img
                  key={label.name}
                  src={label.src}
                  alt={label.name}
                  width={label.width}
                  height={label.height}
                  className="h-10 w-auto object-contain"
                  loading="lazy"
                />
              ))}
              <ButtonLink to="/contact" size="sm" className="ml-auto">
                Nous contacter
                <ArrowRight className="size-4" aria-hidden="true" />
              </ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
