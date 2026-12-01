import { Link } from 'react-router-dom'
import { modules } from '@/data/home'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'

export function ModulesSection() {
  return (
    <section id="modules" className="scroll-mt-24 bg-brand-surface py-14 md:py-20">
      <Container className="flex flex-col gap-8">
        <SectionHeading
          title="Blocs de compétences"
          description="Les formations certifiantes sont organisées en blocs. Il est possible de suivre un parcours complet ou uniquement les compétences utiles à un projet professionnel."
        />

        <ul className="divide-y divide-brand-line border-y border-brand-line bg-white">
          {modules.map((module) => (
            <li key={module.id}>
              <Link
                to="/contact"
                className="flex flex-col gap-1 px-5 py-4 hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="text-sm font-medium text-ink">{module.title}</span>
                <span className="text-xs text-brand-muted">{module.duration}</span>
              </Link>
            </li>
          ))}
        </ul>

        <p className="text-sm text-brand-muted">
          Pour connaître les prochaines sessions et les modalités d’inscription à un bloc,{' '}
          <Link to="/contact" className="text-primary hover:underline">
            contactez l’équipe
          </Link>
          .
        </p>
      </Container>
    </section>
  )
}
