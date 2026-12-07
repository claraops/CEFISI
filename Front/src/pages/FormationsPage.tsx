import { useId, useMemo, useState } from 'react'
import { env } from '@/config/env'
import { usePublishedFormations, usePublishedSessions } from '@/lib/content'
import { usePageMeta } from '@/lib/usePageMeta'
import { FormationCard } from '@/components/formations/FormationCard'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'

const allLevels = 'Tous les niveaux'
type StatusFilter = 'all' | 'open' | 'soon'
type SortOption = 'default' | 'title' | 'level'

const statusOptions: Array<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: 'Toutes les rentrées' },
  { value: 'open', label: 'Rentrée ouverte' },
  { value: 'soon', label: 'Bientôt disponible' },
]

const sortOptions: Array<{ value: SortOption; label: string }> = [
  { value: 'default', label: 'Sélection CEFISI' },
  { value: 'title', label: 'Nom (A à Z)' },
  { value: 'level', label: 'Niveau' },
]

export function FormationsPage() {
  usePageMeta({
    title: 'Nos formations',
    description:
      'Catalogue des formations CEFISI : MOA en SI, concepteur développeur d’applications, No Code et chef de projet Blockchain. Certifications RNCP, financement CPF.',
  })

  const formations = usePublishedFormations()
  const sessions = usePublishedSessions()
  const [query, setQuery] = useState('')
  const [level, setLevel] = useState<string>(allLevels)
  const [status, setStatus] = useState<StatusFilter>('all')
  const [sort, setSort] = useState<SortOption>('default')
  const searchId = useId()
  const sortId = useId()

  const levels = useMemo(
    () => [allLevels, ...Array.from(new Set(formations.map((formation) => formation.levelBadge)))],
    [formations],
  )

  const levelCounts = useMemo(() => {
    const counts = new Map<string, number>()
    formations.forEach((formation) => {
      counts.set(formation.levelBadge, (counts.get(formation.levelBadge) ?? 0) + 1)
    })
    return counts
  }, [formations])

  const statusCounts = useMemo(
    () => ({
      all: formations.length,
      open: formations.filter((formation) => formation.status === 'open').length,
      soon: formations.filter((formation) => formation.status === 'soon').length,
    }),
    [formations],
  )

  const filteredFormations = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    const filtered = formations.filter((formation) => {
      const haystack = [
        formation.title,
        formation.shortTitle,
        formation.tagline,
        formation.levelBadge,
        formation.durationBadge,
        formation.statusLabel,
        formation.outcomes.join(' '),
      ]
        .join(' ')
        .toLowerCase()

      const matchesQuery = normalizedQuery === '' || haystack.includes(normalizedQuery)
      const matchesLevel = level === allLevels || formation.levelBadge === level
      const matchesStatus = status === 'all' || formation.status === status

      return matchesQuery && matchesLevel && matchesStatus
    })

    if (sort === 'title') {
      return filtered.sort((a, b) => a.shortTitle.localeCompare(b.shortTitle, 'fr'))
    }

    if (sort === 'level') {
      return filtered.sort((a, b) => a.levelBadge.localeCompare(b.levelBadge, 'fr'))
    }

    return filtered
  }, [formations, query, level, status, sort])

  const hasFilters = query.trim() !== '' || level !== allLevels || status !== 'all'

  const resetFilters = () => {
    setQuery('')
    setLevel(allLevels)
    setStatus('all')
    setSort('default')
  }

  return (
    <div className="flex flex-col pb-12">
      <PageHeader
        title="Nos formations"
        description="Des parcours courts et certifiants, conçus pour les personnes en reconversion et les salariés qui souhaitent faire évoluer leurs compétences."
        breadcrumbs={[{ label: 'Formations' }]}
        actions={
          <>
            <ButtonLink href={env.candidatureUrl} variant="light">
              Candidater
            </ButtonLink>
            <ButtonLink to="/contact" variant="inverse">
              Poser une question
            </ButtonLink>
          </>
        }
      >
        <dl className="flex flex-wrap gap-x-8 gap-y-3 border-t border-white/15 pt-4">
          <div className="flex items-baseline gap-2">
            <dt className="text-sm text-white/55">Parcours</dt>
            <dd className="text-sm font-semibold text-white">{formations.length}</dd>
          </div>
          <div className="flex items-baseline gap-2">
            <dt className="text-sm text-white/55">Certification</dt>
            <dd className="text-sm font-semibold text-white">RNCP 6 et 7</dd>
          </div>
          <div className="flex items-baseline gap-2">
            <dt className="text-sm text-white/55">Lieu</dt>
            <dd className="text-sm font-semibold text-white">Créteil</dd>
          </div>
        </dl>
      </PageHeader>

      <div className="bg-brand-surface py-8 md:py-12">
        <Container className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start lg:gap-8">
          <aside className="lg:sticky lg:top-28">
            <div className="overflow-hidden rounded-md border border-brand-line bg-white shadow-card">
              <div className="flex items-center justify-between gap-3 border-b border-brand-line px-5 py-4">
                <h2 className="text-sm font-bold text-ink">Filtrer</h2>
                <button
                  type="button"
                  onClick={resetFilters}
                  disabled={!hasFilters}
                  className="text-xs font-semibold text-primary hover:underline disabled:pointer-events-none disabled:text-slate-400"
                >
                  Réinitialiser
                </button>
              </div>

              <div className="flex flex-col gap-6 p-5">
                <div className="flex flex-col gap-2">
                  <label htmlFor={searchId} className="text-sm font-medium text-ink">
                    Recherche
                  </label>
                  <input
                    id={searchId}
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Mot-clé, métier, compétence"
                    className="h-11 w-full rounded-md border border-brand-line bg-white px-3 text-sm text-ink transition-colors placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                  />
                </div>

                <fieldset className="flex flex-col gap-2">
                  <legend className="text-sm font-medium text-ink">Niveau</legend>
                  {levels.map((formationLevel) => {
                    const count =
                      formationLevel === allLevels
                        ? formations.length
                        : (levelCounts.get(formationLevel) ?? 0)

                    return (
                      <label
                        key={formationLevel}
                        className={[
                          'flex cursor-pointer items-center justify-between gap-3 rounded-md border px-3 py-2.5 text-sm transition-colors',
                          formationLevel === level
                            ? 'border-primary bg-sky-soft text-ink'
                            : 'border-brand-line text-ink hover:border-slate-300 hover:bg-brand-surface',
                        ].join(' ')}
                      >
                        <span className="flex items-center gap-2">
                          <input
                            type="radio"
                            name={`${searchId}-level`}
                            value={formationLevel}
                            checked={formationLevel === level}
                            onChange={() => setLevel(formationLevel)}
                            className="size-3.5 accent-primary"
                          />
                          {formationLevel}
                        </span>
                        <span className="text-xs text-brand-muted">{count}</span>
                      </label>
                    )
                  })}
                </fieldset>

                <fieldset className="flex flex-col gap-2">
                  <legend className="text-sm font-medium text-ink">Statut</legend>
                  {statusOptions.map((option) => (
                    <label
                      key={option.value}
                      className={[
                        'flex cursor-pointer items-center justify-between gap-3 rounded-md border px-3 py-2.5 text-sm transition-colors',
                        option.value === status
                          ? 'border-primary bg-sky-soft text-ink'
                          : 'border-brand-line text-ink hover:border-slate-300 hover:bg-brand-surface',
                      ].join(' ')}
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`${searchId}-status`}
                          value={option.value}
                          checked={option.value === status}
                          onChange={() => setStatus(option.value)}
                          className="size-3.5 accent-primary"
                        />
                        {option.label}
                      </span>
                      <span className="text-xs text-brand-muted">{statusCounts[option.value]}</span>
                    </label>
                  ))}
                </fieldset>
              </div>
            </div>

            <p className="mt-4 text-xs leading-5 text-brand-muted">
              Les places sont limitées. Un entretien permet de vérifier les prérequis et le
              financement avant l’inscription.
            </p>
          </aside>

          <section aria-labelledby="resultats-formations" className="flex min-w-0 flex-col gap-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 id="resultats-formations" className="sr-only">
                Résultats de la recherche
              </h2>
              <p aria-live="polite" className="text-sm text-brand-muted">
                <span className="font-semibold text-ink">{filteredFormations.length}</span>{' '}
                {filteredFormations.length > 1 ? 'formations disponibles' : 'formation disponible'}
              </p>
              <div className="flex items-center gap-2">
                <label htmlFor={sortId} className="text-sm text-brand-muted">
                  Trier par
                </label>
                <select
                  id={sortId}
                  value={sort}
                  onChange={(event) => setSort(event.target.value as SortOption)}
                  className="h-10 rounded-md border border-brand-line bg-white px-2 text-sm text-ink transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredFormations.length > 0 ? (
              <div className="grid gap-5 xl:grid-cols-2">
                {filteredFormations.map((formation) => {
                  const session = sessions.find(
                    (item) => item.formationSlug === formation.slug,
                  )

                  return (
                    <FormationCard key={formation.slug} formation={formation} session={session} />
                  )
                })}
              </div>
            ) : (
              <div className="rounded-md border border-brand-line bg-white px-6 py-12 text-center shadow-card">
                <h3 className="text-lg font-bold text-ink">Aucune formation ne correspond</h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-brand-muted">
                  Essayez un autre mot-clé ou élargissez le niveau et le statut sélectionnés pour
                  afficher l’ensemble du catalogue.
                </p>
                <Button onClick={resetFilters} variant="secondary" size="sm" className="mt-4">
                  Réinitialiser les filtres
                </Button>
              </div>
            )}

            <div className="mt-2 flex flex-col gap-5 rounded-md bg-ink p-6 text-white shadow-lift md:flex-row md:items-center">
              <div className="flex-1">
                <h2 className="text-lg font-bold text-white">Une question sur un parcours ?</h2>
                <p className="mt-1.5 text-sm leading-6 text-white/70">
                  L’équipe pédagogique vous aide à choisir la formation adaptée à votre projet, votre
                  expérience et vos contraintes de financement.
                </p>
              </div>
              <ButtonLink to="/contact" variant="light" className="md:shrink-0">
                Nous contacter
              </ButtonLink>
            </div>
          </section>
        </Container>
      </div>
    </div>
  )
}
