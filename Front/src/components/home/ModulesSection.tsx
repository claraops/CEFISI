import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { modules } from '@/data/home'
import { Badge } from '@/components/ui/Badge'
import { SectionHeading } from '@/components/ui/SectionHeading'

export function ModulesSection() {
  return (
    <section id="modules" className="flex scroll-mt-24 flex-col gap-5">
      <SectionHeading
        eyebrow="Formations à la carte"
        title="Des formations courtes à la carte"
        description="Nos formations certifiantes sont organisées en blocs de compétences : suivez l'intégralité d'un parcours ou seulement les blocs dont vous avez besoin."
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {modules.map((module) => (
          <Link
            key={module.id}
            to="/contact"
            className="group flex min-h-24 flex-col justify-between gap-3 rounded-[4px] border border-line bg-base-100 p-4 transition duration-200 hover:-translate-y-0.5 hover:border-primary hover:shadow-sm"
          >
            <span className="text-sm leading-5 font-medium text-base-content">{module.title}</span>
            <span className="flex items-center justify-between gap-2">
              <Badge variant="muted">{module.duration}</Badge>
              <ArrowRight
                className="size-4 text-primary opacity-0 transition duration-200 group-hover:translate-x-0.5 group-hover:opacity-100"
                aria-hidden="true"
              />
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
