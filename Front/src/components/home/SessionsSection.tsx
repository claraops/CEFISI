import { useState } from 'react'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { sessions, type TrainingSession } from '@/data/home'
import { Badge } from '@/components/ui/Badge'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { SectionHeading } from '@/components/ui/SectionHeading'

function SessionCard({ session }: { session: TrainingSession }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const detailsId = `${session.id}-details`

  return (
    <Card className="flex h-full flex-col gap-3 p-6 transition duration-200 hover:-translate-y-1 hover:shadow-md">
      <p className="text-sm leading-5 font-medium text-muted">{session.date}</p>
      <h3 className="text-[22px] leading-[30px] font-semibold text-base-content">
        {session.title}
      </h3>
      <Badge variant="outline" className="max-w-full whitespace-normal">
        {session.badge}
      </Badge>

      {isExpanded ? (
        <div
          id={detailsId}
          className="animate-rise flex flex-col gap-3 border-t border-line pt-3 text-sm leading-5 text-muted"
        >
          <p>{session.summary}</p>
          <ul className="flex flex-col gap-2">
            {session.highlights.map((highlight) => (
              <li key={highlight} className="flex gap-2">
                <span
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                  aria-hidden="true"
                />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="mt-auto pt-2">
        {session.cta.href ? (
          <ButtonLink href={session.cta.href} variant="secondary" size="sm">
            {session.cta.label}
            <ArrowRight className="size-4" aria-hidden="true" />
          </ButtonLink>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            aria-expanded={isExpanded}
            aria-controls={detailsId}
            onClick={() => setIsExpanded((current) => !current)}
          >
            {isExpanded ? 'Masquer le programme' : session.cta.label}
            <ChevronDown
              className={[
                'size-4 transition-transform duration-200',
                isExpanded ? 'rotate-180' : '',
              ].join(' ')}
              aria-hidden="true"
            />
          </Button>
        )}
      </div>
    </Card>
  )
}

export function SessionsSection() {
  return (
    <section id="formations" className="flex scroll-mt-24 flex-col gap-6">
      <SectionHeading
        eyebrow="Rentrées 2026"
        title="Prochaines rentrées"
        description="Deux rentrées sont programmées en 2026 pour vous former aux métiers du numérique."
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
    </section>
  )
}
