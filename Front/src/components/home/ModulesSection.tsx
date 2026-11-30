import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { modules } from '@/data/home'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'

export function ModulesSection() {
  return (
    <section id="modules" className="scroll-mt-28 bg-brand-surface py-16 md:py-24">
      <Container className="flex flex-col gap-10">
        <SectionHeading
          eyebrow="Formations à la carte"
          title="Des blocs de compétences, pas seulement des diplômes"
          description="Nos formations certifiantes sont organisées en blocs : suivez un parcours complet ou uniquement les compétences dont vous avez besoin."
        />

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((module, index) => (
            <Link
              key={module.id}
              to="/contact"
              className="group relative flex min-h-28 flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-brand-line/70 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-sky-300 hover:shadow-lift"
            >
              <div
                className="pointer-events-none absolute -top-10 -right-10 size-28 rounded-full bg-sky-100 opacity-0 blur-2xl transition group-hover:opacity-100"
                aria-hidden="true"
              />
              <div className="relative flex items-start justify-between gap-3">
                <span className="text-[11px] font-bold tracking-[0.14em] text-slate-400 uppercase">
                  Bloc {String(index + 1).padStart(2, '0')}
                </span>
                <ArrowUpRight
                  className="size-4 text-sky-600 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </div>
              <div className="relative">
                <p className="text-base font-bold text-ink transition group-hover:text-sky-700">
                  {module.title}
                </p>
                <p className="mt-1 text-xs font-semibold text-teal-700">{module.duration}</p>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  )
}
