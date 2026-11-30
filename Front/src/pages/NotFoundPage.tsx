import { ArrowLeft, ArrowRight, Compass, SearchX } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePageMeta } from '@/lib/usePageMeta'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'

const quickLinks = [
  { label: 'Le catalogue de formations', to: '/formations' },
  { label: 'Notre approche pédagogique', to: '/approche' },
  { label: 'Rencontrer l’équipe', to: '/equipe' },
  { label: 'Nous contacter', to: '/contact' },
]

export function NotFoundPage() {
  usePageMeta({
    title: 'Page introuvable (404)',
    description:
      'La page demandée n’existe pas ou a été déplacée. Retrouvez les formations et informations du CEFISI.',
  })

  return (
    <Container className="py-10 md:py-16">
      <div className="bg-deep relative isolate overflow-hidden rounded-[2.5rem] px-6 py-14 text-center text-white md:px-12 md:py-20">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -top-24 left-1/4 size-80 rounded-full bg-sky-400/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-28 right-1/4 size-72 rounded-full bg-teal-300/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-5">
          <span className="inline-flex size-16 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-sky-200 backdrop-blur">
            <SearchX className="size-8" aria-hidden="true" />
          </span>

          <p className="text-[6rem] leading-none font-extrabold tracking-[-0.06em] text-white/15 md:text-[8rem]">
            404
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
            Cette page n’existe pas ou a été déplacée.
          </h1>
          <p className="max-w-lg text-sm leading-7 text-sky-100/75 md:text-base">
            Pas de panique : votre prochaine formation est peut-être à un clic. Retrouvez le
            catalogue, la pédagogie ou l’équipe CEFISI.
          </p>

          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to="/" size="lg">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Retour à l’accueil
            </ButtonLink>
            <ButtonLink to="/formations" variant="inverse" size="lg">
              Voir les formations
              <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {quickLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-sky-100/80 transition hover:border-white/30 hover:bg-white/10 hover:text-white"
              >
                <Compass className="size-3.5" aria-hidden="true" />
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </Container>
  )
}
