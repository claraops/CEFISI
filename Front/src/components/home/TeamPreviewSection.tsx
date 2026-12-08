import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePublicTeam } from '@/lib/team'
import { TeamState } from '@/components/team/TeamState'
import { teamCommitments, teamIntro } from '@/data/equipe'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'

export function TeamPreviewSection() {
  const state = usePublicTeam()
  const featured = (state.data ?? []).slice(0, 4)

  return (
    <section id="equipe" className="scroll-mt-24 py-10 md:py-12">
      <Container className="flex flex-col gap-6">
        <SectionHeading
          title="L’équipe pédagogique"
          description={teamIntro}
          actions={
            <ButtonLink to="/equipe" variant="secondary">
              Voir toute l’équipe
            </ButtonLink>
          }
        />

        {state.status !== 'ready' ? <TeamState status={state.status} retry={state.retry} /> : null}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((member) => (
            <Link
              key={member.id}
              to={`/equipe#${member.id}`}
              className="group flex h-full flex-col overflow-hidden rounded-md border border-brand-line bg-white shadow-soft transition duration-200 ease-out hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lift"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-brand-surface">
                <img
                  src={member.photo}
                  alt={`${member.name}, ${member.role}`}
                  className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.04]"
                  loading="lazy"
                />
                <span className="absolute top-3 left-3 rounded-sm bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-ink opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  Voir le profil
                </span>
                <div className="absolute inset-x-0 bottom-0 bg-ink/80 px-4 py-2.5">
                  <h3 className="text-[14px] leading-tight font-bold text-white">{member.name}</h3>
                  <p className="mt-0.5 truncate text-[12px] leading-4 text-white/70">
                    {member.role}
                  </p>
                </div>
              </div>
              <div className="flex flex-1 items-start justify-between gap-2 p-4">
                <p className="line-clamp-2 text-[12.5px] leading-5 text-brand-muted">
                  {member.focus}
                </p>
                <ChevronRight
                  className="mt-0.5 size-4 shrink-0 text-slate-300 transition-colors group-hover:text-primary"
                  aria-hidden="true"
                />
              </div>
            </Link>
          ))}
        </div>

        <div className="rounded-md bg-ink px-5 py-4 shadow-lift">
          <ul className="grid gap-3 sm:grid-cols-3">
            {teamCommitments.map((commitment) => (
              <li
                key={commitment}
                className="flex items-start gap-2.5 text-[13px] leading-5 font-medium text-white/85"
              >
                <span
                  aria-hidden="true"
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-white/50"
                />
                <span>{commitment}</span>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  )
}
