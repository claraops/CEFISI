import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { usePublishedFormations, usePublishedSessions } from '@/lib/content'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { FormationCard } from '@/components/formations/FormationCard'

const allLevels = 'Tous les niveaux'

export function FormationsShowcase() {
  const formations = usePublishedFormations()
  const sessions = usePublishedSessions()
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
    <section id="formations" className="scroll-mt-24 py-14 md:py-20">
      <Container className="flex flex-col gap-7">
        <SectionHeading
          title="Nos formations"
          description="Des parcours certifiants reconnus par les entreprises, construits autour de projets réels et d’un accompagnement individualisé."
          actions={
            <ButtonLink to="/formations" variant="secondary">
              Tout le catalogue
            </ButtonLink>
          }
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" aria-label="Filtrer par niveau">
            {options.map((option) => {
              const isActive = option === level

              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setLevel(option)}
                  className={[
                    'rounded border px-3 py-1.5 text-xs font-medium transition-colors',
                    isActive
                      ? 'border-primary bg-primary text-white'
                      : 'border-brand-line bg-white text-ink hover:border-slate-400',
                  ].join(' ')}
                >
                  {option}
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-brand-muted" aria-live="polite">
              {visibleFormations.length}{' '}
              {visibleFormations.length > 1 ? 'parcours affichés' : 'parcours affiché'}
            </span>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => scrollBy(-1)}
                disabled={!canScrollBack}
                className="inline-flex size-8 items-center justify-center rounded border border-brand-line bg-white text-ink transition-colors hover:border-slate-400 disabled:pointer-events-none disabled:opacity-40"
                aria-label="Afficher les formations précédentes"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollBy(1)}
                disabled={!canScrollForward}
                className="inline-flex size-8 items-center justify-center rounded border border-brand-line bg-white text-ink transition-colors hover:border-slate-400 disabled:pointer-events-none disabled:opacity-40"
                aria-label="Afficher les formations suivantes"
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div
          ref={scrollerRef}
          className="scrollbar-none -mx-1 flex snap-x snap-mandatory gap-5 overflow-x-auto px-1 pb-1"
        >
          {visibleFormations.map((formation) => {
            const session = sessions.find((item) => item.formationSlug === formation.slug)

            return (
              <div
                key={formation.slug}
                className="w-[86%] shrink-0 snap-start sm:w-[47%] xl:w-[32%]"
              >
                <FormationCard formation={formation} session={session} />
              </div>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
