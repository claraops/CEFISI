import { usePublicTeam } from '@/lib/content'
import { teamCommitments, teamIntro } from '@/data/equipe'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'

export function TeamPreviewSection() {
  const team = usePublicTeam()
  const featured = team.slice(0, 4)

  return (
    <section id="equipe" className="scroll-mt-24 bg-brand-surface py-14 md:py-20">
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
            <article key={member.id}>
              <img
                src={member.photo}
                alt={`${member.name}, ${member.role}`}
                className="aspect-[4/5] w-full border border-brand-line bg-white object-cover object-top"
                loading="lazy"
              />
              <h3 className="mt-3 text-base font-bold text-ink">{member.name}</h3>
              <p className="mt-0.5 text-sm text-brand-muted">{member.role}</p>
              {member.leadership ? (
                <p className="mt-1 text-xs text-brand-muted">Cofondateur de CEFISI</p>
              ) : null}
            </article>
          ))}
        </div>

        <ul className="flex flex-col gap-2 border-t border-brand-line pt-5 text-sm text-brand-muted sm:flex-row sm:gap-8">
          {teamCommitments.map((commitment) => (
            <li key={commitment}>{commitment}</li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
