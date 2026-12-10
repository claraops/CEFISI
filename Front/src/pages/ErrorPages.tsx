import type { ReactNode } from 'react'
import { landingForRole, useAuth } from '@/lib/auth/AuthProvider'
import { usePageMeta } from '@/lib/usePageMeta'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'

type ErrorLayoutProps = {
  code: string
  title: string
  description: string
  pageTitle: string
  actions: ReactNode
}

export function ErrorLayout({ code, title, description, pageTitle, actions }: ErrorLayoutProps) {
  usePageMeta({ title: pageTitle, description })

  return (
    <Container className="py-14 md:py-20">
      <div className="max-w-2xl" role="alert">
        <p className="text-sm font-medium text-brand-muted">{code}</p>
        <h1 className="mt-2 text-3xl leading-tight font-bold text-ink md:text-4xl">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-brand-muted md:text-base md:leading-7">
          {description}
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">{actions}</div>
      </div>
    </Container>
  )
}

export function ForbiddenPage() {
  const { user } = useAuth()
  return (
    <ErrorLayout
      code="Erreur 403"
      pageTitle="Accès refusé (403)"
      title="Vous n’avez pas accès à cette page"
      description="Votre rôle ne permet pas de consulter cette page. Si vous pensez qu’il s’agit d’une erreur, contactez un administrateur."
      actions={
        <>
          <ButtonLink to={user ? landingForRole(user.role) : '/admin/login'}>
            {user ? 'Retour à mon espace' : 'Se connecter'}
          </ButtonLink>
          <ButtonLink to="/" variant="secondary">
            Retour à l’accueil
          </ButtonLink>
        </>
      }
    />
  )
}

export function SessionExpiredPage() {
  return (
    <ErrorLayout
      code="Session expirée"
      pageTitle="Session expirée"
      title="Votre session a expiré"
      description="Pour votre sécurité, vous êtes déconnecté après une période d’inactivité. Reconnectez-vous pour continuer."
      actions={
        <>
          <ButtonLink to="/admin/login">
            Me reconnecter
          </ButtonLink>
          <ButtonLink to="/" variant="secondary">
            Retour à l’accueil
          </ButtonLink>
        </>
      }
    />
  )
}

export function ServerErrorPage() {
  return (
    <ErrorLayout
      code="Erreur 500"
      pageTitle="Erreur du serveur (500)"
      title="Un problème est survenu de notre côté"
      description="L’opération n’a pas pu aboutir. Réessayez dans un instant ; si le problème persiste, contactez-nous."
      actions={
        <>
          <ButtonLink to="/">Retour à l’accueil</ButtonLink>
          <ButtonLink to="/contact" variant="secondary">
            Nous contacter
          </ButtonLink>
        </>
      }
    />
  )
}
