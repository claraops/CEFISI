import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { certificationLabels } from '@/data/home'
import { partnerLogos } from '@/lib/home'
import { usePublicSettings } from '@/lib/publicSettings'
import { Container } from '@/components/ui/Container'

type PartnerLogo = {
  name: string
  src: string
  width: number
  height: number
}

export function PartnersSection() {
  const [activeLogo, setActiveLogo] = useState<PartnerLogo | null>(null)
  const settings = usePublicSettings()
  const allLogos: PartnerLogo[] = [
    ...partnerLogos(settings.data?.partners ?? []),
    ...certificationLabels,
  ]

  useEffect(() => {
    if (!activeLogo) {
      return
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveLogo(null)
      }
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [activeLogo])

  const loop = [...allLogos, ...allLogos]

  return (
    <section id="partenaires" className="border-y border-brand-line bg-white py-10 md:py-12">
      <Container className="flex flex-col gap-7">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-lg font-bold text-ink md:text-xl">Partenaires et certifications</h2>
            <p className="mt-1 max-w-xl text-sm leading-6 text-brand-muted">
              Les organismes qui accompagnent nos formations, leur financement et la reconnaissance
              de nos parcours.
            </p>
          </div>
          <p className="text-xs text-brand-muted">Cliquez sur un logo pour l’agrandir</p>
        </div>

        <div className="marquee-pause relative -mx-4 overflow-hidden sm:-mx-6 md:-mx-8 lg:-mx-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-linear-to-r from-white to-transparent sm:w-16"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-linear-to-l from-white to-transparent sm:w-16"
          />

          <ul className="marquee-track flex items-center py-1">
            {loop.map((logo, index) => {
              const isClone = index >= allLogos.length

              return (
                <li
                  key={`${logo.name}-${index}`}
                  className="shrink-0 px-2 sm:px-3"
                  data-clone={isClone ? 'true' : undefined}
                  aria-hidden={isClone || undefined}
                >
                  <button
                    type="button"
                    onClick={() => setActiveLogo(logo)}
                    tabIndex={isClone ? -1 : undefined}
                    className="group/logo flex h-16 w-36 items-center justify-center rounded border border-transparent bg-white px-3 transition duration-200 hover:border-brand-line hover:bg-brand-surface focus-visible:border-primary/40 sm:h-20 sm:w-44"
                    aria-label={`Agrandir le logo ${logo.name}`}
                  >
                    <img
                      src={logo.src}
                      alt={logo.name}
                      width={logo.width}
                      height={logo.height}
                      loading="lazy"
                      className="max-h-10 w-auto max-w-full object-contain transition duration-200 group-hover/logo:scale-105 sm:max-h-12"
                    />
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </Container>

      {activeLogo ? (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/75 p-4"
          role="presentation"
          onMouseDown={() => setActiveLogo(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Logo ${activeLogo.name}`}
            className="relative w-full max-w-lg overflow-hidden rounded-md border border-brand-line bg-white shadow-lift"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveLogo(null)}
              className="absolute top-3 right-3 inline-flex size-9 items-center justify-center rounded border border-brand-line bg-white text-brand-muted transition-colors hover:bg-brand-surface hover:text-ink"
              aria-label="Fermer l’aperçu du logo"
            >
              <X className="size-4" aria-hidden="true" />
            </button>

            <div className="flex flex-col items-center gap-5 px-8 pt-12 pb-8">
              <img
                src={activeLogo.src}
                alt={activeLogo.name}
                width={activeLogo.width}
                height={activeLogo.height}
                className="max-h-44 w-auto max-w-full object-contain"
              />
              <p className="text-sm font-semibold text-ink">{activeLogo.name}</p>
            </div>

            <div className="border-t border-brand-line bg-brand-surface px-5 py-3 text-center text-xs text-brand-muted">
              Logo officiel du partenaire ou de la certification
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}
