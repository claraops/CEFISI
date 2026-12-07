import { Link } from 'react-router-dom'
import { modules } from '@/data/home'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'

export function ModulesSection() {
  return (
    <section id="modules" className="scroll-mt-24 py-16 md:py-24">
      <Container className="flex flex-col gap-8">
        <SectionHeading
          title="Blocs de compétences"
          description="Les formations certifiantes sont organisées en blocs. Il est possible de suivre un parcours complet ou uniquement les compétences utiles à un projet professionnel."
        />

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((module) => (
            <Link
              key={module.id}
              to="/contact"
              className="group flex items-center justify-between gap-4 rounded-md border border-brand-line bg-white p-4 shadow-soft transition duration-150 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-card"
            >
              <span className="text-sm font-semibold text-ink transition-colors group-hover:text-primary">
                {module.title}
              </span>
              <span className="shrink-0 rounded bg-brand-surface px-2 py-1 text-xs font-medium text-brand-muted">
                {module.duration}
              </span>
            </Link>
          ))}
        </div>

        <div className="flex flex-col gap-4 rounded-md bg-brand-surface p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-sm leading-6 text-brand-muted">
            Pour connaître les prochaines sessions et les modalités d’inscription à un bloc,
            contactez l’équipe pédagogique.
          </p>
          <ButtonLink to="/contact" variant="secondary" className="sm:shrink-0">
            Demander le programme
          </ButtonLink>
        </div>
      </Container>
    </section>
  )
}
