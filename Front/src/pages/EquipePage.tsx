import { ArrowRight, BadgeCheck, Check, HeartHandshake, Quote, Users } from 'lucide-react'
import { teamCommitments, teamIntro } from '@/data/equipe'
import { usePublicTeam } from '@/lib/content'
import { usePageMeta } from '@/lib/usePageMeta'
import { Badge } from '@/components/ui/Badge'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { SectionHeading } from '@/components/ui/SectionHeading'

export function EquipePage() {
  usePageMeta({
    title: 'Notre équipe',
    description:
      'L’équipe pédagogique du CEFISI : des enseignants et professionnels du numérique engagés auprès de chaque promotion.',
  })

  const team = usePublicTeam()

  return (
    <Container className="flex flex-col gap-10 py-6 md:gap-16 md:py-10">
      <PageHeader
        eyebrow="Le CEFISI"
        title="Des professionnels du terrain, pas seulement des enseignants"
        description={teamIntro}
        breadcrumbs={[{ label: 'Équipe' }]}
        actions={
          <ButtonLink to="/contact" variant="inverse" size="lg">
            Échanger avec nous
            <ArrowRight className="size-4" aria-hidden="true" />
          </ButtonLink>
        }
      >
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-sky-100/85">
            <Users className="size-3.5 text-teal-300" aria-hidden="true" />
            {team.length} intervenants
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-sky-100/85">
            <BadgeCheck className="size-3.5 text-amber-300" aria-hidden="true" />
            Cofondateurs et experts reconnus
          </span>
        </div>
      </PageHeader>

      <section className="flex flex-col gap-8" aria-labelledby="equipe-pedagogique">
        <SectionHeading
          id="equipe-pedagogique"
          eyebrow="Équipe pédagogique"
          title="Ceux qui transmettent, accompagnent et font grandir"
          description="Chaque intervenant apporte son expérience de terrain : conseil, développement, architecture, cybersécurité, No Code, IA et pilotage de projets."
        />

        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {team.map((member, index) => (
            <article
              key={member.id}
              className={[
                'group card-lift relative flex h-full flex-col overflow-hidden rounded-3xl border border-brand-line/80 bg-white shadow-soft',
                index === 1 ? 'animate-rise animate-rise-delay-1' : '',
                index === 2 ? 'animate-rise animate-rise-delay-2' : '',
                index === 3 ? 'animate-rise animate-rise-delay-3' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <div className="relative overflow-hidden">
                <img
                  src={member.photo}
                  alt={`${member.name}, ${member.role}`}
                  className="aspect-[4/5] w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                  loading={index < 3 ? 'eager' : 'lazy'}
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#061827] via-[#061827]/10 to-transparent"
                  aria-hidden="true"
                />
                {member.leadership ? (
                  <span className="absolute top-4 left-4 inline-flex items-center gap-1 rounded-full bg-amber-300 px-2.5 py-1 text-[10px] font-bold text-amber-950 shadow">
                    <BadgeCheck className="size-3" aria-hidden="true" />
                    Cofondateur·rice
                  </span>
                ) : null}
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <h3 className="text-xl font-bold tracking-tight text-white">{member.name}</h3>
                  <p className="mt-0.5 text-xs font-semibold text-sky-200">{member.role}</p>
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-4 p-5">
                <p className="text-[11px] font-bold tracking-[0.14em] text-slate-400 uppercase">
                  {member.focus}
                </p>
                <p className="text-sm leading-6 text-brand-muted">{member.bio}</p>
                <ul className="mt-auto flex flex-wrap gap-1.5 pt-1">
                  {member.expertise.map((skill) => (
                    <li key={skill}>
                      <Badge variant="muted">{skill}</Badge>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-deep relative overflow-hidden rounded-[2.5rem] p-6 text-white md:p-10">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-25" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -top-24 right-1/4 size-80 rounded-full bg-sky-400/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center">
          <div className="flex flex-col gap-5">
            <Quote className="size-8 text-sky-300" aria-hidden="true" />
            <p className="text-xl leading-8 font-semibold text-white md:text-2xl md:leading-9">
              « Nous accordons la même importance à l’humain et au professionnalisme. C’est ce qui
              fait la différence dans un parcours de reconversion. »
            </p>
            <p className="text-sm text-sky-100/65">L’équipe CEFISI</p>
          </div>

          <div className="rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur">
            <p className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] text-sky-200 uppercase">
              <HeartHandshake className="size-4" aria-hidden="true" />
              Notre engagement
            </p>
            <ul className="mt-4 flex flex-col gap-3">
              {teamCommitments.map((commitment) => (
                <li key={commitment} className="flex gap-2.5 text-sm leading-6 text-sky-100/85">
                  <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-teal-400/20 text-teal-200">
                    <Check className="size-3.5" aria-hidden="true" />
                  </span>
                  {commitment}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="flex flex-col items-center gap-4 rounded-[2rem] border border-brand-line bg-brand-surface px-6 py-10 text-center">
        <h2 className="max-w-2xl text-2xl font-bold tracking-tight text-ink md:text-3xl">
          Envie d’échanger avec l’équipe avant de vous lancer ?
        </h2>
        <p className="max-w-2xl text-sm leading-6 text-brand-muted">
          Posez vos questions sur les parcours, les prérequis ou les financements. Nous vous
          orientons vers la formation la plus adaptée à votre projet.
        </p>
        <ButtonLink to="/contact" size="lg">
          Contacter l’équipe
          <ArrowRight className="size-4" aria-hidden="true" />
        </ButtonLink>
      </section>
    </Container>
  )
}
