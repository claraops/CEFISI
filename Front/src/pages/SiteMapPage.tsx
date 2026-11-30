import { Link } from 'react-router-dom'
import { formations } from '@/data/formations'
import { usePageMeta } from '@/lib/usePageMeta'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'

const sections = [
  {
    title: 'Pages',
    links: [
      { label: 'Accueil', to: '/' },
      { label: 'Nos formations', to: '/formations' },
      { label: 'Notre approche', to: '/approche' },
      { label: 'Notre équipe', to: '/equipe' },
      { label: 'Contact', to: '/contact' },
    ],
  },
  {
    title: 'Informations légales',
    links: [
      { label: 'Politique de confidentialité', to: '/politique-de-confidentialite' },
      { label: 'Mentions légales', to: '/mentions-legales' },
    ],
  },
]

export function SiteMapPage() {
  usePageMeta({
    title: 'Plan du site',
    description: 'Retrouvez toutes les pages et formations du site CEFISI.',
  })

  return (
    <Container className="flex flex-col gap-8 py-8 md:gap-10 md:py-12">
      <PageHeader
        title="Plan du site"
        description="Retrouvez l’ensemble des pages et des formations du site CEFISI."
        breadcrumbs={[{ label: 'Plan du site' }]}
      />

      <div className="grid gap-5 md:grid-cols-3">
        {sections.map((section) => (
          <Card key={section.title} className="flex flex-col gap-3 p-5">
            <h2 className="text-base leading-6 font-semibold text-base-content">{section.title}</h2>
            <ul className="flex flex-col gap-2">
              {section.links.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="rounded-[2px] text-sm leading-5 text-muted transition hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        ))}

        <Card className="flex flex-col gap-3 p-5">
          <h2 className="text-base leading-6 font-semibold text-base-content">Formations</h2>
          <ul className="flex flex-col gap-2">
            {formations.map((formation) => (
              <li key={formation.slug}>
                <Link
                  to={`/formations/${formation.slug}`}
                  className="rounded-[2px] text-sm leading-5 text-muted transition hover:text-primary"
                >
                  {formation.shortTitle}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </Container>
  )
}
