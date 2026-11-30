import { AlertTriangle, ArrowLeft, ArrowRight } from 'lucide-react'
import { usePageMeta } from '@/lib/usePageMeta'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'

export function NotFoundPage() {
  usePageMeta({
    title: 'Page introuvable (404)',
    description:
      'La page demandée n’existe pas ou a été déplacée. Retrouvez les formations et informations du CEFISI.',
  })

  return (
    <Container className="flex flex-col items-center gap-5 py-16 text-center md:py-24">
      <span className="inline-flex size-16 items-center justify-center rounded-full bg-base-200 text-primary">
        <AlertTriangle className="size-8" aria-hidden="true" />
      </span>

      <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Erreur 404</p>

      <h1 className="max-w-2xl text-[2rem] leading-[2.5rem] font-semibold tracking-[-0.02em] text-base-content md:text-4xl md:leading-[2.75rem] md:font-bold">
        Cette page n’existe pas ou a été déplacée.
      </h1>

      <p className="max-w-xl text-base leading-6 text-muted">
        Vérifiez l’adresse saisie ou revenez à l’accueil. Vous pouvez aussi consulter directement
        notre catalogue de formations.
      </p>

      <div className="flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
        <ButtonLink to="/" fullWidth className="sm:w-auto">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Retour à l’accueil
        </ButtonLink>
        <ButtonLink to="/formations" variant="secondary" fullWidth className="sm:w-auto">
          Voir les formations
          <ArrowRight className="size-4" aria-hidden="true" />
        </ButtonLink>
      </div>
    </Container>
  )
}
