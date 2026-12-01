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
    <Container className="flex flex-col gap-8 py-8 md:py-12">
      <Breadcrumbs items={[{ label: title }]} />

      <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 py-10 text-center md:py-16">
        <span className="inline-flex size-16 items-center justify-center rounded-full bg-base-200 text-primary">
          <Clock className="size-8" aria-hidden="true" />
        </span>

        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          Bientôt disponible
        </p>

        <h1 className="text-[2rem] leading-[2.5rem] font-semibold tracking-[-0.02em] text-base-content md:text-4xl md:leading-[2.75rem] md:font-bold">
          {title}
        </h1>

        <p className="max-w-xl text-base leading-6 text-muted">
          {description ??
            'Cette page est en cours de rédaction. Le contenu juridique définitif sera publié prochainement.'}
        </p>

        <ButtonLink to="/" variant="secondary">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Retour à l’accueil
        </ButtonLink>
      </div>
    </Container>
  )
}
