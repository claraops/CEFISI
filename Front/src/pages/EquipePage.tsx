import { ArrowRight, Check, Users } from 'lucide-react'
import { teamCommitments, teamIntro, teamMembers } from '@/data/equipe'
import { usePageMeta } from '@/lib/usePageMeta'
import { Badge } from '@/components/ui/Badge'
import { ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'

const avatarAccents = [
  'from-primary/20 to-primary/5 text-primary',
  'from-sky-200 to-sky-50 text-sky-700',
  'from-emerald-200 to-emerald-50 text-emerald-700',
  'from-violet-200 to-violet-50 text-violet-700',
]

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

export function EquipePage() {
  usePageMeta({
    title: 'Notre équipe',
    description:
      'L’équipe pédagogique du CEFISI : des enseignants et professionnels du numérique engagés auprès de chaque promotion.',
  })

  return (
    <Container className="flex flex-col gap-10 py-8 md:gap-14 md:py-12">
      <PageHeader
        eyebrow="Le CEFISI"
        title="Notre équipe"
        description={teamIntro}
        breadcrumbs={[{ label: 'Équipe' }]}
      />

      <section className="flex flex-col gap-5" aria-labelledby="equipe-pedagogique">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            Équipe pédagogique
          </p>
          <h2
            id="equipe-pedagogique"
            className="text-2xl leading-9 font-semibold text-base-content md:text-[28px]"
          >
            Des professionnels engagés
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {teamMembers.map((member, index) => (
            <Card
              key={member.id}
              className={[
                'flex h-full flex-col gap-4 p-6',
                index === 1 ? 'animate-rise animate-rise-delay-1' : '',
                index === 2 ? 'animate-rise animate-rise-delay-2' : '',
                index === 3 ? 'animate-rise animate-rise-delay-3' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <span
                className={`inline-flex size-16 items-center justify-center rounded-full bg-gradient-to-br text-xl font-semibold ${avatarAccents[index % avatarAccents.length]}`}
                aria-hidden="true"
              >
                {initials(member.name)}
              </span>

              <div className="flex flex-col gap-1">
                <h3 className="text-lg leading-6 font-semibold text-base-content">{member.name}</h3>
                <p className="text-sm leading-5 font-medium text-primary">{member.role}</p>
                <p className="text-xs leading-4 text-muted">{member.focus}</p>
              </div>

              <p className="text-sm leading-5 text-muted">{member.bio}</p>

              <ul className="mt-auto flex flex-wrap gap-1.5 pt-1">
                {member.expertise.map((skill) => (
                  <li key={skill}>
                    <Badge variant="muted">{skill}</Badge>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Card className="flex flex-col gap-4 bg-base-200 p-6">
          <span className="inline-flex size-10 items-center justify-center rounded-[8px] bg-base-100 text-primary">
            <Users className="size-5" aria-hidden="true" />
          </span>
          <h2 className="text-[22px] leading-[30px] font-semibold text-base-content">
            Notre engagement auprès des participants
          </h2>
          <ul className="flex flex-col gap-2">
            {teamCommitments.map((commitment) => (
              <li key={commitment} className="flex gap-2 text-sm leading-5 text-muted">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{commitment}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="flex flex-col justify-center gap-4 p-6 lg:p-8">
          <h2 className="text-[22px] leading-[30px] font-semibold text-base-content">
            Envie d’échanger avec l’équipe ?
          </h2>
          <p className="text-base leading-6 text-muted">
            Posez vos questions sur les parcours, les prérequis ou les financements. Nous vous
            orientons vers la formation la plus adaptée à votre projet.
          </p>
          <div>
            <ButtonLink to="/contact">
              Contacter l’équipe
              <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          </div>
        </Card>
      </section>
    </Container>
  )
}
