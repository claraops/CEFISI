import { ArrowUpRight, TrendingUp } from 'lucide-react'
import { assets } from '@/config/assets'
import { keyStats } from '@/data/home'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'

export function StatsSection() {
  return (
    <section id="chiffres-cles" className="scroll-mt-28 bg-brand-surface py-16 md:py-24">
      <Container className="flex flex-col gap-10">
        <SectionHeading
          eyebrow="Chiffres clés"
          title="Intégrez en quelques mois le secteur du numérique"
          description="Des formations intensives, basées sur la pratique et les projets, qui rendent opérationnel rapidement. Les diplômés évoluent ensuite dans un secteur en pleine expansion."
          actions={
            <ButtonLink to="/approche" variant="secondary">
              Notre pédagogie
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          }
        />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center">
          <div className="grid gap-4 sm:grid-cols-2">
            {keyStats.map((stat, index) => (
              <div
                key={`${stat.label}-${stat.detail}`}
                className={[
                  'relative overflow-hidden rounded-3xl border border-white bg-white p-6 shadow-soft',
                  index === 0 ? 'sm:col-span-2' : '',
                ].join(' ')}
              >
                <div
                  className="pointer-events-none absolute -top-10 -right-8 size-28 rounded-full bg-sky-100 blur-2xl"
                  aria-hidden="true"
                />
                <p className="relative text-[11px] font-bold tracking-[0.14em] text-slate-400 uppercase">
                  {stat.label}
                </p>
                <p
                  className={[
                    'relative mt-2 font-extrabold tracking-[-0.04em] text-gradient-sky',
                    index === 0 ? 'text-5xl md:text-6xl' : 'text-4xl',
                  ].join(' ')}
                >
                  {stat.value}
                </p>
                <p className="relative mt-1 text-xs text-brand-muted">{stat.detail}</p>
              </div>
            ))}
          </div>

          <figure className="relative overflow-hidden rounded-[2rem] border border-white bg-white p-4 shadow-lift">
            <img
              src={assets.insertion2022}
              alt="Analyse de l'insertion des diplômés après formation"
              className="h-auto w-full rounded-2xl object-contain"
              loading="lazy"
            />
            <figcaption className="mt-4 flex items-start gap-3 rounded-2xl bg-slate-50 p-3">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
                <TrendingUp className="size-4" aria-hidden="true" />
              </span>
              <span className="text-xs leading-5 text-brand-muted">
                <strong className="block text-sm text-ink">Analyse de l’insertion après formation</strong>
                Promotion 2022 · source CEFISI. Les parcours sont suivis pendant six mois après la
                sortie.
              </span>
            </figcaption>
          </figure>
        </div>
      </Container>
    </section>
  )
}
