import { usePublicTeam } from '@/lib/content'
import { teamCommitments, teamIntro } from '@/data/equipe'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'

export function TeamPreviewSection() {
  const team = usePublicTeam()
  const featured = team.slice(0, 4)

  return (
    <section id="equipe" className="scroll-mt-24 py-16 md:py-24">
      <Container className="flex flex-col gap-8">
        <SectionHeading
          title="L’équipe pédagogique"
          description={teamIntro}
          actions={
            <ButtonLink to="/equipe" variant="secondary">
              Voir toute l’équipe
            </ButtonLink>
          }
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((member) => (
            <article
              key={member.id}
              className="group flex h-full flex-col overflow-hidden rounded-md border border-brand-line bg-white shadow-card transition duration-200 ease-out hover:-translate-y-1 hover:border-slate-300 hover:shadow-lift"
            >
              <div className="aspect-[4/5] overflow-hidden bg-brand-surface">
                <img
                  src={member.photo}
                  alt={`${member.name}, ${member.role}`}
                  className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.04]"
                  loading="lazy"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-base font-bold text-ink">{member.name}</h3>
                <p className="mt-0.5 text-sm text-brand-muted">{member.role}</p>
                <p className="mt-3 text-sm leading-6 font-medium text-ink">{member.focus}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="rounded-md bg-brand-surface p-6">
          <div className="grid gap-4 sm:grid-cols-3">
            {teamCommitments.map((commitment) => (
              <p key={commitment} className="text-sm leading-6 font-medium text-ink">
                {commitment}
              </p>
            ))}
          </div>
        </div>
      </Container>
    </section>
  )
}
