import { ArrowRight, CalendarDays } from 'lucide-react'
import { sessions, type TrainingSession } from '@/data/home'
import { Badge } from '@/components/ui/Badge'
import { ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { SectionHeading } from '@/components/ui/SectionHeading'

function SessionCard({ session }: { session: TrainingSession }) {
  return (
    <Card className="flex h-full flex-col gap-3 p-6 transition duration-200 hover:-translate-y-1 hover:shadow-md">
      <p className="inline-flex items-center gap-2 text-sm leading-5 font-medium text-muted">
        <CalendarDays className="size-4 shrink-0 text-primary" aria-hidden="true" />
        {session.date}
      </p>
      <h3 className="text-[22px] leading-[30px] font-semibold text-base-content">
        {session.title}
      </h3>
      <Badge variant="outline" className="max-w-full whitespace-normal">
        {session.badge}
      </Badge>

      <p className="text-sm leading-5 text-muted">{session.summary}</p>

      <ul className="flex flex-col gap-2 text-sm leading-5 text-muted">
        {session.highlights.map((highlight) => (
          <li key={highlight} className="flex gap-2">
            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
            <span>{highlight}</span>
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-2">
        {session.cta.to ? (
          <ButtonLink to={session.cta.to} variant="secondary" size="sm">
            {session.cta.label}
            <ArrowRight className="size-4" aria-hidden="true" />
          </ButtonLink>
        ) : (
          <ButtonLink href={session.cta.href} variant="secondary" size="sm">
            {session.cta.label}
            <ArrowRight className="size-4" aria-hidden="true" />
          </ButtonLink>
        )}
      </div>
    </Card>
  )
}

export function SessionsSection() {
  return (
    <section id="rentrees" className="flex scroll-mt-24 flex-col gap-6">
      <SectionHeading
        eyebrow="Rentrées 2026"
        title="Prochaines rentrées"
        description="Deux rentrées sont programmées en 2026, et un nouveau parcours Blockchain est en préparation."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {sessions.map((session, index) => (
          <div
            key={session.id}
            className={[
              'animate-rise',
              index === 1 ? 'animate-rise-delay-1' : '',
              index === 2 ? 'animate-rise-delay-2' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <SessionCard session={session} />
          </div>
        ))}
      </div>

      <div>
        <ButtonLink to="/formations" variant="secondary">
          Voir tout le catalogue
          <ArrowRight className="size-4" aria-hidden="true" />
        </ButtonLink>
      </div>
    </section>
  )
}
