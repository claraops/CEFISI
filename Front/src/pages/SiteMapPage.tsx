import { Link } from 'react-router-dom'
import { navigation } from '@/data/home'
import { usePublishedTrainings } from '@/lib/trainings'
import { usePageMeta } from '@/lib/usePageMeta'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'

export function SiteMapPage() {
  usePageMeta({
    title: 'Plan du site',
    description: 'Retrouvez toutes les pages et formations du site CEFISI.',
  })

  const formations = usePublishedTrainings().data ?? []

  const sections = [
    {
      title: 'Pages du site',
      links: navigation.map((item) => ({ label: item.label, to: item.to })),
    },
    {
      title: 'Informations légales',
      links: [
        { label: 'Politique de confidentialité', to: '/politique-de-confidentialite' },
        { label: 'Mentions légales', to: '/mentions-legales' },
      ],
    },
  ]

  return (
    <div className="flex flex-col gap-8 pb-12">
      <PageHeader
        title="Plan du site"
        description="Toutes les pages du site CEFISI, réunies sur cette page."
        breadcrumbs={[{ label: 'Plan du site' }]}
      />

      <Container className="grid gap-10 md:grid-cols-2">
        {sections.map((section) => (
          <section key={section.title} className="flex flex-col gap-3">
            <h2 className="border-b border-brand-line pb-2 text-base font-bold text-ink">
              {section.title}
            </h2>
            <ul className="flex flex-col gap-1">
              {section.links.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-brand-muted hover:text-primary">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section className="flex flex-col gap-3 md:col-span-2">
          <h2 className="border-b border-brand-line pb-2 text-base font-bold text-ink">
            Nos formations
          </h2>
          <ul className="grid gap-1 sm:grid-cols-2">
            {formations.map((formation) => (
              <li key={formation.slug}>
                <Link
                  to={`/formations/${formation.slug}`}
                  className="text-sm text-brand-muted hover:text-primary"
                >
                  {formation.shortTitle}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </div>
  )
}
