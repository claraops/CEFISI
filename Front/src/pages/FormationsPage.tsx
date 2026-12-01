import { useId, useMemo, useState } from 'react'
import { env } from '@/config/env'
import { usePublishedFormations } from '@/lib/content'
import { usePageMeta } from '@/lib/usePageMeta'
import { FormationCard } from '@/components/formations/FormationCard'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'

const allLevels = 'Tous les niveaux'

export function FormationsPage() {
  usePageMeta({
    title: 'Nos formations',
    description:
      'Catalogue des formations CEFISI : MOA en SI, concepteur développeur d’applications, No Code et chef de projet Blockchain. Certifications RNCP, financement CPF.',
  })

  const formations = usePublishedFormations()
  const [query, setQuery] = useState('')
  const [level, setLevel] = useState<string>(allLevels)
  const searchId = useId()
  const levelId = useId()

  const levels = useMemo(
    () => [allLevels, ...Array.from(new Set(formations.map((formation) => formation.levelBadge)))],
    [formations],
  )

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
  }, [formations, query, level])

  const hasFilters = query.trim() !== '' || level !== allLevels

  const resetFilters = () => {
    setQuery('')
    setLevel(allLevels)
  }

  return (
    <div className="flex flex-col gap-10 pb-14">
      <PageHeader
        title="Nos formations"
        description="Des parcours courts et certifiants, conçus pour les personnes en reconversion et les salariés qui souhaitent faire évoluer leurs compétences."
        breadcrumbs={[{ label: 'Formations' }]}
        actions={
          <>
            <ButtonLink href={env.candidatureUrl}>Candidater</ButtonLink>
            <ButtonLink to="/contact" variant="secondary">
              Poser une question
            </ButtonLink>
          </>
        }
      />

      <Container className="flex flex-col gap-7">
        <section aria-labelledby="filtres-formations" className="flex flex-col gap-4">
          <h2 id="filtres-formations" className="sr-only">
            Filtrer les formations
          </h2>

          <div className="flex flex-col gap-4 border border-brand-line bg-brand-surface p-4 md:flex-row md:items-end">
            <div className="flex flex-1 flex-col gap-1.5">
              <label htmlFor={searchId} className="text-sm font-medium text-ink">
                Rechercher une formation
              </label>
              <input
                id={searchId}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Mot-clé, niveau, compétence"
                className="h-10 w-full rounded border border-brand-line bg-white px-3 text-sm text-ink placeholder:text-slate-400 focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5 md:w-56">
              <label htmlFor={levelId} className="text-sm font-medium text-ink">
                Niveau
              </label>
              <select
                id={levelId}
                value={level}
                onChange={(event) => setLevel(event.target.value)}
                className="h-10 w-full rounded border border-brand-line bg-white px-3 text-sm text-ink focus:border-primary focus:outline-none"
              >
                {levels.map((formationLevel) => (
                  <option key={formationLevel} value={formationLevel}>
                    {formationLevel}
                  </option>
                ))}
              </select>
            </div>

            <Button variant="ghost" onClick={resetFilters} disabled={!hasFilters}>
              Réinitialiser
            </Button>
          </div>

          <p aria-live="polite" className="text-sm text-brand-muted">
            {filteredFormations.length}{' '}
            {filteredFormations.length > 1 ? 'formations disponibles' : 'formation disponible'}
          </p>
        </section>

        {filteredFormations.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredFormations.map((formation) => (
              <FormationCard key={formation.slug} formation={formation} />
            ))}
          </div>
        ) : (
          <div className="border border-brand-line bg-white px-6 py-12 text-center">
            <h2 className="text-lg font-bold text-ink">Aucune formation ne correspond</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-brand-muted">
              Essayez un autre mot-clé ou élargissez le niveau sélectionné pour afficher l’ensemble
              du catalogue.
            </p>
            <Button onClick={resetFilters} variant="secondary" size="sm" className="mt-4">
              Réinitialiser les filtres
            </Button>
          </div>
        )}

        <div className="flex flex-col gap-4 border border-brand-line bg-brand-surface p-6 md:flex-row md:items-center">
          <div className="flex-1">
            <h2 className="text-lg font-bold text-ink">Une question sur un parcours ?</h2>
            <p className="mt-1 text-sm leading-6 text-brand-muted">
              L’équipe pédagogique vous aide à choisir la formation adaptée à votre projet, votre
              expérience et vos contraintes de financement.
            </p>
          </div>
          <ButtonLink to="/contact" className="md:shrink-0">
            Nous contacter
          </ButtonLink>
        </div>
      </Container>
    </div>
  )
}
