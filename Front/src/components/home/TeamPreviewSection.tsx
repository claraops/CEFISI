import { ArrowRight, BadgeCheck } from 'lucide-react'
import { usePublicTeam } from '@/lib/content'
import { teamCommitments, teamIntro } from '@/data/equipe'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'

export function TeamPreviewSection() {
  const team = usePublicTeam()
  const featured = team.slice(0, 4)

  return (
    <section id="equipe" className="bg-deep-soft relative scroll-mt-28 overflow-hidden py-16 text-white md:py-24">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-25" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-24 top-1/4 size-80 rounded-full bg-teal-400/15 blur-3xl" aria-hidden="true" />

      <Container className="relative flex flex-col gap-10">
        <SectionHeading
          inverted
          eyebrow="L’équipe"
          title="Des professionnels du terrain, pas seulement des enseignants"
          description={teamIntro}
          actions={
            <ButtonLink to="/equipe" variant="inverse">
              Rencontrer l’équipe
              <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          }
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((member, index) => (
            <article
              key={member.id}
              className={[
                'group relative overflow-hidden rounded-[1.75rem] border border-white/15 bg-white/5',
                index === 0 ? 'animate-rise' : '',
                index === 1 ? 'animate-rise animate-rise-delay-1' : '',
                index === 2 ? 'animate-rise animate-rise-delay-2' : '',
                index === 3 ? 'animate-rise animate-rise-delay-3' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <img
                src={member.photo}
                alt={`${member.name}, ${member.role}`}
                className="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#061827] via-[#061827]/35 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                {member.leadership ? (
                  <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-bold text-amber-950">
                    <BadgeCheck className="size-3" aria-hidden="true" />
                    Cofondateur·rice
                  </span>
                ) : null}
                <h3 className="text-base font-bold text-white">{member.name}</h3>
                <p className="text-xs leading-4 text-sky-100/75">{member.role}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur md:flex-row md:items-center">
          <div className="flex flex-wrap gap-2">
            {teamCommitments.map((commitment) => (
              <span
                key={commitment}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-sky-100/85"
              >
                <span className="size-1.5 rounded-full bg-teal-300" aria-hidden="true" />
                {commitment}
              </span>
            ))}
          </div>
          <ButtonLink to="/contact" variant="inverse" size="sm" className="md:ml-auto md:shrink-0">
            Échanger avec nous
            <ArrowRight className="size-4" aria-hidden="true" />
          </ButtonLink>
        </div>
      </Container>
    </section>
  )
}
