import { useId, useMemo, useState } from 'react'
import { ArrowRight, RotateCcw, Search, SearchX, ShieldCheck, Sparkles } from 'lucide-react'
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
    <Container className="flex flex-col gap-8 py-6 md:gap-10 md:py-10">
      <PageHeader
        eyebrow="Catalogue 2026"
        title="Des formations qui transforment les trajectoires"
        description="Intensives et de haut niveau, nos formations s’adressent à des candidats à fort potentiel : esprit logique, rigueur, engagement, expérience de l’entreprise et goût du travail en équipe."
        breadcrumbs={[{ label: 'Formations' }]}
        actions={
          <>
            <ButtonLink href={env.candidatureUrl} size="lg">
              Candidater
              <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink to="/contact" variant="inverse" size="lg">
              Poser une question
            </ButtonLink>
          </>
        }
      >
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-sky-100/85">
            <ShieldCheck className="size-3.5 text-teal-300" aria-hidden="true" />
            Certifications RNCP 6 et 7
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-sky-100/85">
            <Sparkles className="size-3.5 text-amber-300" aria-hidden="true" />
            Éligible CPF et OPCO
          </span>
        </div>
      </PageHeader>

      <section aria-labelledby="filtres-formations" className="flex flex-col gap-6">
        <h2 id="filtres-formations" className="sr-only">
          Filtrer les formations
        </h2>

        <div className="-mt-14 flex flex-col gap-4 rounded-2xl border border-brand-line bg-white p-4 shadow-lift md:mx-4 md:flex-row md:items-end md:p-5">
          <div className="flex flex-1 flex-col gap-2">
            <label htmlFor={searchId} className="text-xs font-bold tracking-wide text-slate-500 uppercase">
              Rechercher une formation
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id={searchId}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Mot-clé, niveau, compétence…"
                className="h-12 w-full rounded-xl border border-brand-line bg-slate-50 pr-3 pl-11 text-base text-ink transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2 md:w-56">
            <label htmlFor={levelId} className="text-xs font-bold tracking-wide text-slate-500 uppercase">
              Niveau
            </label>
            <select
              id={levelId}
              value={level}
              onChange={(event) => setLevel(event.target.value)}
              className="h-12 w-full rounded-xl border border-brand-line bg-slate-50 px-3 text-sm font-medium text-ink transition focus:border-sky-400 focus:bg-white focus:outline-none"
            >
              {levels.map((formationLevel) => (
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

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p aria-live="polite" className="text-sm font-medium text-brand-muted">
            {filteredFormations.length}{' '}
            {filteredFormations.length > 1 ? 'formations disponibles' : 'formation disponible'}
          </p>
          <div className="flex flex-wrap gap-2">
            {levels.slice(1).map((formationLevel) => (
              <button
                key={formationLevel}
                type="button"
                onClick={() => setLevel(formationLevel)}
                className={[
                  'rounded-full px-3 py-1.5 text-xs font-semibold transition',
                  level === formationLevel
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-sky-50 hover:text-sky-700',
                ].join(' ')}
              >
                {formationLevel}
              </button>
            ))}
          </div>
        </div>

        {filteredFormations.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredFormations.map((formation, index) => (
              <div
                key={formation.slug}
                className={[
                  'animate-rise h-full',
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
          <div className="flex flex-col items-center gap-3 rounded-3xl border border-brand-line bg-white px-6 py-16 text-center shadow-soft">
            <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
              <SearchX className="size-7" aria-hidden="true" />
            </span>
            <h2 className="text-xl font-bold text-ink">Aucune formation ne correspond</h2>
            <p className="max-w-md text-sm leading-6 text-brand-muted">
              Essayez un autre mot-clé ou élargissez le niveau sélectionné pour afficher l’ensemble
              du catalogue.
            </p>
            <Button onClick={resetFilters} variant="secondary" size="sm">
              <RotateCcw className="size-4" aria-hidden="true" />
              Réinitialiser les filtres
            </Button>
          </div>
        )}
      </section>

      <div className="bg-deep relative overflow-hidden rounded-[2rem] p-6 text-white md:p-9">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
        <div className="relative flex flex-col gap-5 md:flex-row md:items-center">
          <div className="flex flex-1 flex-col gap-2">
            <h2 className="text-2xl font-bold tracking-tight text-white">
              Une question sur un parcours ?
            </h2>
            <p className="max-w-2xl text-sm leading-6 text-sky-100/75">
              L’équipe pédagogique vous aide à choisir la formation adaptée à votre projet, votre
              expérience et vos contraintes de financement.
            </p>
          </div>
          <ButtonLink to="/contact" size="lg" className="md:shrink-0">
            Nous contacter
            <ArrowRight className="size-4" aria-hidden="true" />
          </ButtonLink>
        </div>
      </div>
    </Container>
  )
}
