import { useId, useMemo, useState } from 'react'
import { RotateCcw, Search, SearchX } from 'lucide-react'
import { formationLevels, formations } from '@/data/formations'
import { usePageMeta } from '@/lib/usePageMeta'
import { FormationCard } from '@/components/formations/FormationCard'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'

const allLevels = formationLevels[0]

export function FormationsPage() {
  usePageMeta({
    title: 'Nos formations',
    description:
      'Catalogue des formations CEFISI : MOA en SI, concepteur développeur d’applications, No Code et chef de projet Blockchain. Certifications RNCP, financement CPF.',
  })

  const [query, setQuery] = useState('')
  const [level, setLevel] = useState<string>(allLevels)
  const searchId = useId()
  const levelId = useId()

  const filteredFormations = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return formations.filter((formation) => {
      const haystack = [
        formation.title,
        formation.shortTitle,
        formation.tagline,
        formation.levelBadge,
        formation.durationBadge,
      ]
        .join(' ')
        .toLowerCase()

      const matchesQuery = normalizedQuery === '' || haystack.includes(normalizedQuery)
      const matchesLevel = level === allLevels || formation.levelBadge === level

      return matchesQuery && matchesLevel
    })
  }, [query, level])

  const hasFilters = query.trim() !== '' || level !== allLevels

  const resetFilters = () => {
    setQuery('')
    setLevel(allLevels)
  }

  return (
    <Container className="flex flex-col gap-8 py-8 md:gap-10 md:py-12">
      <PageHeader
        eyebrow="Catalogue"
        title="Nos formations"
        description="Intensives et de haut niveau, nos formations s’adressent à des candidats à fort potentiel, alliant esprit logique, rigueur, engagement, expérience de l’entreprise et aptitude au travail en équipe."
        breadcrumbs={[{ label: 'Formations' }]}
      />

      <section aria-labelledby="filtres-formations" className="flex flex-col gap-4">
        <h2 id="filtres-formations" className="sr-only">
          Filtrer les formations
        </h2>

        <div className="flex flex-col gap-4 rounded-[8px] border border-line bg-base-200 p-4 md:flex-row md:items-end">
          <div className="flex flex-1 flex-col gap-2">
            <label htmlFor={searchId} className="text-sm leading-5 font-medium text-base-content">
              Rechercher une formation
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                id={searchId}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Mot-clé, niveau, compétence…"
                className="h-11 w-full rounded-[4px] border border-line bg-base-100 pr-3 pl-10 text-base text-base-content placeholder:text-muted"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2 md:w-60">
            <label htmlFor={levelId} className="text-sm leading-5 font-medium text-base-content">
              Niveau
            </label>
            <select
              id={levelId}
              value={level}
              onChange={(event) => setLevel(event.target.value)}
              className="h-11 w-full rounded-[4px] border border-line bg-base-100 px-3 text-base text-base-content"
            >
              {formationLevels.map((formationLevel) => (
                <option key={formationLevel} value={formationLevel}>
                  {formationLevel}
                </option>
              ))}
            </select>
          </div>

          <Button
            variant="ghost"
            onClick={resetFilters}
            disabled={!hasFilters}
            className="md:mb-0.5"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Réinitialiser
          </Button>
        </div>

        <p aria-live="polite" className="text-sm leading-5 text-muted">
          {filteredFormations.length}{' '}
          {filteredFormations.length > 1 ? 'formations affichées' : 'formation affichée'}
        </p>

        {filteredFormations.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredFormations.map((formation, index) => (
              <div
                key={formation.slug}
                className={[
                  'animate-rise',
                  index === 1 ? 'animate-rise-delay-1' : '',
                  index === 2 ? 'animate-rise-delay-2' : '',
                  index === 3 ? 'animate-rise-delay-3' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <FormationCard formation={formation} index={index} />
              </div>
            ))}
          </div>
        ) : (
          <Card className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <span className="inline-flex size-12 items-center justify-center rounded-full bg-base-200 text-muted">
              <SearchX className="size-6" aria-hidden="true" />
            </span>
            <h2 className="text-xl leading-7 font-semibold text-base-content">
              Aucune formation ne correspond à votre recherche
            </h2>
            <p className="max-w-md text-sm leading-5 text-muted">
              Essayez un autre mot-clé ou élargissez le niveau sélectionné pour afficher l’ensemble
              du catalogue.
            </p>
            <Button onClick={resetFilters} variant="secondary" size="sm">
              <RotateCcw className="size-4" aria-hidden="true" />
              Réinitialiser les filtres
            </Button>
          </Card>
        )}
      </section>

      <Card className="flex flex-col gap-4 bg-base-200 p-6 md:flex-row md:items-center">
        <div className="flex flex-1 flex-col gap-2">
          <h2 className="text-[22px] leading-[30px] font-semibold text-base-content">
            Une question sur un parcours ?
          </h2>
          <p className="text-base leading-6 text-muted">
            L’équipe pédagogique peut vous aider à choisir la formation adaptée à votre projet et à
            votre expérience.
          </p>
        </div>
        <ButtonLink to="/contact" className="md:shrink-0">
          Nous contacter
        </ButtonLink>
      </Card>
    </Container>
  )
}
