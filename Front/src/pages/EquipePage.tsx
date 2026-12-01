import { useId, useMemo, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { teamCommitments, teamIntro } from '@/data/equipe'
import { usePublicTeam } from '@/lib/content'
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

  const team = usePublicTeam()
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

      const haystack = [member.name, member.role, member.focus, member.bio, member.expertise.join(' ')]
        .join(' ')
        .toLowerCase()

      return matchesFilter && (normalizedQuery === '' || haystack.includes(normalizedQuery))
    })
  }, [team, filter, query])

  return (
    <div className="flex flex-col gap-12 pb-14">
      <PageHeader
        title="L’équipe pédagogique"
        description={teamIntro}
        breadcrumbs={[{ label: 'Équipe' }]}
        actions={<ButtonLink to="/contact">Échanger avec nous</ButtonLink>}
      >
        <p className="text-sm text-brand-muted">
          {team.length} intervenants, issus de l’entreprise et de l’enseignement supérieur.
        </p>
      </PageHeader>

      <Container className="flex flex-col gap-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2" aria-label="Filtrer l’équipe">
            {filters.map((option) => {
              const isActive = option.value === filter

              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setFilter(option.value)}
                  className={[
                    'rounded border px-3 py-1.5 text-xs font-medium transition-colors',
                    isActive
                      ? 'border-primary bg-primary text-white'
                      : 'border-brand-line bg-white text-ink hover:border-slate-400',
                  ].join(' ')}
                >
                  {option.label} ({option.count})
                </button>
              )
            })}
          </div>

          <div className="flex flex-col gap-1.5 md:w-72">
            <label htmlFor={searchId} className="text-sm font-medium text-ink">
              Rechercher un intervenant
            </label>
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Nom, rôle, expertise"
              className="h-10 w-full rounded border border-brand-line bg-white px-3 text-sm text-ink placeholder:text-slate-400 focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <p aria-live="polite" className="text-sm text-brand-muted">
          <span className="font-medium text-ink">{filteredTeam.length}</span>{' '}
          {filteredTeam.length > 1 ? 'intervenants affichés' : 'intervenant affiché'}
        </p>

        {filteredTeam.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTeam.map((member) => (
              <article
                key={member.id}
                className="flex h-full flex-col border border-brand-line bg-white"
              >
                <img
                  src={member.photo}
                  alt={`${member.name}, ${member.role}`}
                  className="aspect-[4/5] w-full border-b border-brand-line bg-white object-cover object-top"
                  loading="lazy"
                />
                <div className="flex flex-1 flex-col p-5">
                  <span className="w-fit rounded bg-brand-surface px-2 py-0.5 text-[11px] font-medium text-brand-ink">
                    {member.leadership ? 'Direction' : 'Formateur'}
                  </span>
                  <h2 className="mt-3 text-lg font-bold text-ink">{member.name}</h2>
                  <p className="mt-0.5 text-sm text-brand-muted">{member.role}</p>
                  <p className="mt-3 text-sm font-medium text-ink">{member.focus}</p>
                  <p className="mt-2 text-xs text-brand-muted">{member.expertise.join(', ')}</p>

                  <details className="group mt-auto border-t border-brand-line pt-3">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-primary [&::-webkit-details-marker]:hidden">
                      Présentation
                      <ChevronDown
                        className="size-4 shrink-0 transition-transform group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="mt-2 text-sm leading-6 text-brand-muted">{member.bio}</p>
                  </details>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="border border-brand-line bg-white px-6 py-12 text-center">
            <h2 className="text-lg font-bold text-ink">Aucun intervenant ne correspond</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-brand-muted">
              Essayez un autre mot-clé ou affichez l’ensemble de l’équipe.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter('all')
                setQuery('')
              }}
              className="mt-4 rounded border border-brand-line bg-white px-3.5 py-1.5 text-xs font-medium text-ink hover:border-slate-400"
            >
              Réinitialiser les filtres
            </button>
          </div>
        )}
      </Container>

      <Container>
        <section className="grid gap-8 border border-brand-line bg-brand-surface p-6 md:p-8 lg:grid-cols-[1fr_1fr]">
          <div className="flex flex-col gap-3">
            <h2 className="text-xl font-bold text-ink">Notre engagement</h2>
            <p className="text-sm leading-6 text-brand-muted">
              « Nous accordons la même importance à l’humain et au professionnalisme. C’est ce qui
              fait la différence dans un parcours de reconversion. »
            </p>
            <p className="text-sm text-brand-muted">L’équipe CEFISI</p>
          </div>

          <ul className="flex flex-col gap-2 border-t border-brand-line pt-5 text-sm leading-6 text-brand-muted lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            {teamCommitments.map((commitment) => (
              <li key={commitment}>{commitment}</li>
            ))}
          </ul>
        </section>
      </Container>

      <Container>
        <section className="flex flex-col items-start gap-4 border-t border-brand-line pt-8 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-bold text-ink">Une question avant de vous lancer ?</h2>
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
