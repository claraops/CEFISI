import { useId, useMemo, useState } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import { teamCommitments, teamIntro } from '@/data/equipe'
import { usePublicTeam } from '@/lib/team'
import { TeamState } from '@/components/team/TeamState'
import { usePageMeta } from '@/lib/usePageMeta'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'

type TeamFilter = 'all' | 'direction' | 'formateurs'

export function EquipePage() {
  usePageMeta({
    title: 'Notre équipe',
    description:
      'L’équipe pédagogique du CEFISI : des enseignants et professionnels du numérique engagés auprès de chaque promotion.',
  })

  const state = usePublicTeam()
  const team = useMemo(() => state.data ?? [], [state.data])
  const [filter, setFilter] = useState<TeamFilter>('all')
  const [query, setQuery] = useState('')
  const searchId = useId()

  const directionCount = team.filter((member) => member.leadership).length
  const formateurCount = team.length - directionCount

  const filters: Array<{ value: TeamFilter; label: string; count: number }> = [
    { value: 'all', label: 'Tous', count: team.length },
    { value: 'direction', label: 'Direction', count: directionCount },
    { value: 'formateurs', label: 'Formateurs', count: formateurCount },
  ]

  const filteredTeam = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return team.filter((member) => {
      const matchesFilter =
        filter === 'all' ||
        (filter === 'direction' ? Boolean(member.leadership) : !member.leadership)

      const haystack = [
        member.name,
        member.role,
        member.focus,
        member.bio,
        member.expertise.join(' '),
      ]
        .join(' ')
        .toLowerCase()

      return matchesFilter && (normalizedQuery === '' || haystack.includes(normalizedQuery))
    })
  }, [team, filter, query])

  return (
    <div className="flex flex-col pb-12">
      <PageHeader
        title="L’équipe pédagogique"
        description={teamIntro}
        breadcrumbs={[{ label: 'Équipe' }]}
        actions={
          <ButtonLink to="/contact" variant="light">
            Échanger avec nous
          </ButtonLink>
        }
      >
        <p className="text-sm text-white/60">
          {team.length} intervenants, issus de l’entreprise et de l’enseignement supérieur.
        </p>
      </PageHeader>

      <div className="bg-brand-surface py-8 md:py-12">
        <Container className="flex flex-col gap-6">
          <div className="flex flex-col gap-3 rounded-md border border-brand-line bg-white p-3 shadow-soft lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-1 rounded bg-brand-surface p-1">
              {filters.map((option) => {
                const isActive = option.value === filter

                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setFilter(option.value)}
                    className={[
                      'rounded px-3 py-1.5 text-xs font-semibold transition-colors',
                      isActive
                        ? 'bg-white text-primary shadow-soft'
                        : 'text-brand-muted hover:text-ink',
                    ].join(' ')}
                  >
                    {option.label}
                    <span className={isActive ? 'ml-1 text-primary/70' : 'ml-1 text-slate-400'}>
                      {option.count}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="relative lg:w-72">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <label htmlFor={searchId} className="sr-only">
                Rechercher un intervenant
              </label>
              <input
                id={searchId}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Nom, rôle, expertise"
                className="h-10 w-full rounded border border-brand-line bg-white pr-3 pl-9 text-sm text-ink transition-colors placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/15 focus:outline-none"
              />
            </div>
          </div>

          <p aria-live="polite" className="text-xs text-brand-muted">
            <span className="font-semibold text-ink">{filteredTeam.length}</span>{' '}
            {filteredTeam.length > 1 ? 'intervenants affichés' : 'intervenant affiché'}
          </p>

          {state.status !== 'ready' ? (
            <TeamState status={state.status} retry={state.retry} />
          ) : filteredTeam.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTeam.map((member) => (
                <article
                  key={member.id}
                  id={member.id}
                  className="group flex h-full scroll-mt-24 flex-col overflow-hidden rounded-md border border-brand-line bg-white shadow-soft transition duration-200 ease-out hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lift"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-brand-surface">
                    <img
                      src={member.photo}
                      alt={`${member.name}, ${member.role}`}
                      className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                    {member.leadership ? (
                      <span className="absolute top-3 left-3 rounded-sm bg-white/95 px-2 py-0.5 text-[10px] font-bold text-ink">
                        Direction
                      </span>
                    ) : null}
                    <div className="absolute inset-x-0 bottom-0 bg-ink/80 px-4 py-2.5">
                      <h2 className="text-[15px] leading-tight font-bold text-white">
                        {member.name}
                      </h2>
                      <p className="mt-0.5 text-[12.5px] leading-5 text-white/75">{member.role}</p>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-sm leading-6 font-medium text-ink">{member.focus}</p>

                    <div className="mt-2.5 flex flex-wrap gap-1">
                      {member.expertise.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-sm bg-brand-surface px-2 py-0.5 text-[11px] font-medium text-brand-muted"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    <details className="group/bio mt-auto border-t border-brand-line pt-3">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[13px] font-semibold text-primary [&::-webkit-details-marker]:hidden">
                        Présentation
                        <ChevronDown
                          className="size-4 shrink-0 transition-transform group-open/bio:rotate-180"
                          aria-hidden="true"
                        />
                      </summary>
                      <p className="mt-2 text-[13px] leading-6 text-brand-muted">{member.bio}</p>
                    </details>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-md border border-brand-line bg-white px-6 py-10 text-center shadow-soft">
              <h2 className="text-base font-bold text-ink">Aucun intervenant ne correspond</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-brand-muted">
                Essayez un autre mot-clé ou affichez l’ensemble de l’équipe.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilter('all')
                  setQuery('')
                }}
                className="mt-4 rounded border border-brand-line bg-white px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-slate-300 hover:bg-brand-surface"
              >
                Réinitialiser les filtres
              </button>
            </div>
          )}
        </Container>
      </div>

      <Container className="mt-10">
        <section className="grid gap-6 rounded-md bg-ink p-6 text-white shadow-lift md:p-8 lg:grid-cols-[1fr_1fr]">
          <div className="flex flex-col gap-3">
            <h2 className="text-xl font-bold text-white">Notre engagement</h2>
            <p className="text-sm leading-7 text-white/75">
              « Nous accordons la même importance à l’humain et au professionnalisme. C’est ce qui
              fait la différence dans un parcours de reconversion. »
            </p>
            <p className="text-sm font-medium text-white/60">L’équipe CEFISI</p>
          </div>

          <ul className="flex flex-col gap-3 border-t border-white/15 pt-5 text-sm leading-6 text-white/75 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            {teamCommitments.map((commitment) => (
              <li key={commitment} className="flex gap-3">
                <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-sm bg-white/50" />
                <span>{commitment}</span>
              </li>
            ))}
          </ul>
        </section>
      </Container>

      <Container className="mt-6">
        <section className="flex flex-col items-start gap-4 rounded-md border border-brand-line bg-white p-5 shadow-soft md:flex-row md:items-center md:justify-between md:p-6">
          <div>
            <h2 className="text-lg font-bold text-ink">Une question avant de vous lancer ?</h2>
            <p className="mt-1 text-sm leading-6 text-brand-muted">
              L’équipe répond aux questions sur les parcours, les prérequis et les financements.
            </p>
          </div>
          <ButtonLink to="/contact">Contacter l’équipe</ButtonLink>
        </section>
      </Container>
    </div>
  )
}
