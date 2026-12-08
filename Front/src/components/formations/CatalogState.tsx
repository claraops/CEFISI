import { Button } from '@/components/ui/Button'

/** Squelette du catalogue pendant le chargement, message et Réessayer en cas d'échec. */
export function CatalogState({ status, retry }: { status: 'loading' | 'error'; retry: () => void }) {
  if (status === 'error') {
    return (
      <div role="alert" className="rounded-md border border-brand-line bg-white px-6 py-10 text-center shadow-card">
        <p className="text-sm text-ink">Impossible de charger les formations pour le moment.</p>
        <Button onClick={retry} variant="secondary" size="sm" className="mt-4">
          Réessayer
        </Button>
      </div>
    )
  }
  return (
    <div className="grid gap-5 sm:grid-cols-2" aria-busy="true" aria-label="Chargement des formations">
      {[0, 1].map((i) => (
        <div key={i} className="h-72 animate-pulse rounded-md border border-brand-line bg-slate-100" />
      ))}
    </div>
  )
}
