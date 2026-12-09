import { useParams } from 'react-router-dom'
import { AsyncBoundary } from '@/components/ui/AsyncBoundary'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Container } from '@/components/ui/Container'
import { PageContent } from '@/components/ui/PageContent'
import { usePublicPage } from '@/lib/pages'
import { usePageMeta } from '@/lib/usePageMeta'
import { NotFoundPage } from '@/pages/NotFoundPage'

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

function Skeleton() {
  return (
    <div className="flex flex-col gap-3" aria-busy="true" aria-label="Chargement de la page">
      <div className="skeleton h-9 w-2/3" />
      <div className="skeleton h-4 w-full" />
      <div className="skeleton h-4 w-full" />
      <div className="skeleton h-4 w-3/4" />
    </div>
  )
}

/** Page éditoriale publiée (mentions légales, confidentialité, pages ajoutées par l'administration). */
export function PublicPage({ slug }: { slug: string }) {
  const state = usePublicPage(slug)
  usePageMeta({ title: state.data?.title ?? 'Page' })

  if (state.status === 'ready' && state.data === null) return <NotFoundPage />

  return (
    <Container className="flex max-w-3xl flex-col gap-8 py-10 md:py-14">
      <Breadcrumbs items={[{ label: state.data?.title ?? 'Page' }]} />
      <AsyncBoundary state={state} skeleton={<Skeleton />} errorMessage="Impossible de charger cette page.">
        {(page) =>
          page && (
            <article className="flex flex-col gap-6">
              <h1 className="text-3xl leading-tight font-bold text-ink md:text-4xl">{page.title}</h1>
              <PageContent content={page.content ?? ''} />
              {page.updatedAt ? (
                <p className="border-t border-brand-line pt-4 text-xs text-brand-muted">
                  Dernière mise à jour le {formatDate(page.updatedAt)}.
                </p>
              ) : null}
            </article>
          )
        }
      </AsyncBoundary>
    </Container>
  )
}

export function PageBySlug() {
  const { slug = '' } = useParams()
  return <PublicPage key={slug} slug={slug} />
}
