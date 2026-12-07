import { Link } from 'react-router-dom'
import { usePageMeta } from '@/lib/usePageMeta'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'

const quickLinks = [
  { label: 'Catalogue de formations', to: '/formations' },
  { label: 'Approche pédagogique', to: '/approche' },
  { label: 'Équipe', to: '/equipe' },
  { label: 'Contact', to: '/contact' },
]

export function NotFoundPage() {
  usePageMeta({
    title: 'Page introuvable (404)',
    description:
      'La page demandée n’existe pas ou a été déplacée. Retrouvez les formations et informations du CEFISI.',
  })

  return (
    <Container className="py-14 md:py-20">
      <div className="max-w-2xl">
        <p className="text-sm font-medium text-brand-muted">Erreur 404</p>
        <h1 className="mt-2 text-3xl leading-tight font-bold text-ink md:text-4xl">
          Cette page n’existe pas ou a été déplacée
        </h1>
        <p className="mt-3 text-sm leading-6 text-brand-muted md:text-base md:leading-7">
          Le lien est peut-être obsolète. Vous pouvez revenir à l’accueil ou consulter directement
          les pages ci-dessous.
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <ButtonLink to="/">Retour à l’accueil</ButtonLink>
          <ButtonLink to="/formations" variant="secondary">
            Voir les formations
          </ButtonLink>
        </div>

        <ul className="mt-10 divide-y divide-brand-line border-y border-brand-line">
          {quickLinks.map((link) => (
            <li key={link.to}>
              <Link
                to={link.to}
                className="block py-3 text-sm font-medium text-primary hover:underline"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Container>
  )
}
