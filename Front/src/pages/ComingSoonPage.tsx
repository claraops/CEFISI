import { ArrowLeft, Clock } from 'lucide-react'
import { usePageMeta } from '@/lib/usePageMeta'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'

type ComingSoonPageProps = {
  title: string
  description?: string
}

export function ComingSoonPage({ title, description }: ComingSoonPageProps) {
  usePageMeta({ title, description })

  return (
    <Container className="flex flex-col gap-8 py-6 md:py-10">
      <Breadcrumbs items={[{ label: title }]} />

      <div className="bg-deep relative isolate overflow-hidden rounded-[2.5rem] px-6 py-14 text-white md:px-12 md:py-20">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -top-24 right-1/4 size-80 rounded-full bg-sky-400/25 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-5 text-center">
          <span className="inline-flex size-16 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-sky-200 backdrop-blur">
            <Clock className="size-8" aria-hidden="true" />
          </span>

          <p className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1.5 text-[11px] font-bold tracking-[0.18em] text-amber-200 uppercase">
            <span className="size-1.5 animate-pulse rounded-full bg-amber-300" aria-hidden="true" />
            Bientôt disponible
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-white md:text-4xl">{title}</h1>
          <p className="max-w-lg text-sm leading-7 text-sky-100/75 md:text-base">
            {description ??
              'Cette page est en cours de préparation. En attendant, retrouvez l’essentiel du CEFISI depuis l’accueil ou contactez-nous directement.'}
          </p>

          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to="/" size="lg">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Retour à l’accueil
            </ButtonLink>
            <ButtonLink to="/contact" variant="inverse" size="lg">
              Nous contacter
            </ButtonLink>
          </div>
        </div>
      </div>
    </Container>
  )
}
