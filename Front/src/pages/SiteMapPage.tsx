import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { navigation } from '@/data/home'
import { usePublishedFormations } from '@/lib/content'
import { usePageMeta } from '@/lib/usePageMeta'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'

export function SiteMapPage() {
  usePageMeta({
    title: 'Plan du site',
    description: 'Retrouvez toutes les pages et formations du site CEFISI.',
  })

  const formations = usePublishedFormations()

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
    <Container className="flex flex-col gap-8 py-6 md:py-10">
      <PageHeader
        eyebrow="Navigation"
        title="Plan du site"
        description="Toutes les pages du site CEFISI, en un seul endroit."
        breadcrumbs={[{ label: 'Plan du site' }]}
      />

      <div className="grid gap-5 md:grid-cols-2">
        {sections.map((section) => (
          <Card key={section.title} className="flex flex-col gap-4 p-6">
            <h2 className="text-lg font-bold text-ink">{section.title}</h2>
            <ul className="flex flex-col gap-1">
              {section.links.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="group flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-brand-muted transition hover:bg-sky-50 hover:text-sky-700"
                  >
                    {link.label}
                    <ArrowRight
                      className="size-4 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        ))}

        <Card className="flex flex-col gap-4 p-6 md:col-span-2">
          <h2 className="text-lg font-bold text-ink">Nos formations</h2>
          <ul className="grid gap-1 sm:grid-cols-2">
            {formations.map((formation) => (
              <li key={formation.slug}>
                <Link
                  to={`/formations/${formation.slug}`}
                  className="group flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-brand-muted transition hover:bg-sky-50 hover:text-sky-700"
                >
                  {formation.shortTitle}
                  <ArrowRight
                    className="size-4 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </Container>
  )
}
