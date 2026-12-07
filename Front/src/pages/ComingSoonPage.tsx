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
    <Container className="flex flex-col gap-8 py-10 md:py-14">
      <Breadcrumbs items={[{ label: title }]} />

      <div className="max-w-2xl border border-brand-line bg-brand-surface p-6 md:p-8">
        <p className="text-sm font-medium text-brand-muted">Page en préparation</p>
        <h1 className="mt-2 text-3xl leading-tight font-bold text-ink md:text-4xl">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-brand-muted md:text-base md:leading-7">
          {description ??
            'Cette page est en cours de rédaction. En attendant, retrouvez l’essentiel du CEFISI depuis l’accueil ou contactez-nous directement.'}
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <ButtonLink to="/">Retour à l’accueil</ButtonLink>
          <ButtonLink to="/contact" variant="secondary">
            Nous contacter
          </ButtonLink>
        </div>
      </div>
    </Container>
  )
}
