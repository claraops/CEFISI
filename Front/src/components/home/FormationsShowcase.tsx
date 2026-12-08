import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { usePublishedTrainings } from '@/lib/trainings'
import { CatalogState } from '@/components/formations/CatalogState'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { FormationCard } from '@/components/formations/FormationCard'

const allLevels = 'Tous les niveaux'

export function FormationsShowcase() {
  const catalog = usePublishedTrainings()
  const formations = catalog.data ?? []
  const [level, setLevel] = useState(allLevels)
  const [canScrollBack, setCanScrollBack] = useState(false)
  const [canScrollForward, setCanScrollForward] = useState(false)
  const scrollerRef = useRef<HTMLDivElement>(null)

  const levels = Array.from(new Set(formations.map((formation) => formation.levelBadge)))
  const options = [allLevels, ...levels]
  const visibleFormations =
    level === allLevels
      ? formations
      : formations.filter((formation) => formation.levelBadge === level)

  useEffect(() => {
    const scroller = scrollerRef.current

    if (!scroller) {
      return
    }

    const handleScroll = () => {
      setCanScrollBack(scroller.scrollLeft > 4)
      setCanScrollForward(scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 4)
    }

    scroller.scrollTo({ left: 0 })
    handleScroll()
    scroller.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll)

    return () => {
      scroller.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
    }
  }, [level])

  const scrollBy = (direction: -1 | 1) => {
    const scroller = scrollerRef.current

    if (!scroller) {
      return
    }

    const amount = Math.max(280, Math.round(scroller.clientWidth * 0.85))
    scroller.scrollBy({
      left: direction * amount,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }

  return (
    <section id="formations" className="scroll-mt-24 bg-brand-surface py-10 md:py-12">
      <Container className="flex flex-col gap-6">
        <SectionHeading
          title="Nos formations"
          description="Des parcours certifiants reconnus par les entreprises, construits autour de projets réels et d’un accompagnement individualisé."
          actions={
            <ButtonLink to="/formations" variant="secondary">
              Tout le catalogue
            </ButtonLink>
          }
        />

        <div className="flex flex-col gap-4 rounded-md border border-brand-line bg-white p-3 shadow-card sm:flex-row sm:items-center sm:justify-between">
          <div
            className="flex flex-wrap items-center gap-1"
            aria-label="Filtrer les formations par niveau"
          >
            {options.map((option) => {
              const isActive = option === level

              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setLevel(option)}
                  className={[
                    'rounded px-3 py-2 text-xs font-semibold transition-colors',
                    isActive
                      ? 'bg-primary text-white shadow-soft'
                      : 'text-brand-muted hover:bg-brand-surface hover:text-ink',
                  ].join(' ')}
                >
                  {option}
                </button>
              )
            })}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-brand-line pt-3 sm:border-t-0 sm:pt-0">
            <span className="text-xs text-brand-muted" aria-live="polite">
              {visibleFormations.length}{' '}
              {visibleFormations.length > 1 ? 'parcours affichés' : 'parcours affiché'}
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => scrollBy(-1)}
                disabled={!canScrollBack}
                className="inline-flex size-9 items-center justify-center rounded-md border border-brand-line bg-white text-ink transition-colors hover:border-slate-300 hover:bg-brand-surface disabled:pointer-events-none disabled:opacity-40"
                aria-label="Afficher les formations précédentes"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollBy(1)}
                disabled={!canScrollForward}
                className="inline-flex size-9 items-center justify-center rounded-md border border-brand-line bg-white text-ink transition-colors hover:border-slate-300 hover:bg-brand-surface disabled:pointer-events-none disabled:opacity-40"
                aria-label="Afficher les formations suivantes"
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div
          ref={scrollerRef}
          className="scrollbar-none -mx-1 flex snap-x snap-mandatory gap-5 overflow-x-auto px-1 pt-1 pb-4"
        >
          {catalog.status !== 'ready' ? (
            <CatalogState status={catalog.status} retry={catalog.retry} />
          ) : null}
          {visibleFormations.map((formation) => {
            return (
              <div
                key={formation.slug}
                className="w-[86%] shrink-0 snap-start sm:w-[47%] xl:w-[32%]"
              >
                <FormationCard formation={formation} />
              </div>
            )
          })}
        </div>

        {catalog.status === 'ready' && visibleFormations.length === 0 ? (
          <p className="rounded-md border border-brand-line bg-white px-5 py-6 text-sm text-brand-muted shadow-card">
            Aucun parcours ne correspond à ce niveau pour le moment. Consultez l’ensemble du
            catalogue pour découvrir les prochaines ouvertures.
          </p>
        ) : null}
      </Container>
    </section>
  )
}
