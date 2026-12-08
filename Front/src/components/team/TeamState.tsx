/** Squelette de la grille équipe pendant le chargement, erreur avec Réessayer en cas d'échec. */
export function TeamState({ status, retry }: { status: 'loading' | 'error'; retry: () => void }) {
  if (status === 'error') {
    return (
      <div role="alert" className="alert alert-error alert-soft">
        <span>Impossible de charger l’équipe pour le moment.</span>
        <button type="button" className="btn btn-sm" onClick={retry}>
          Réessayer
        </button>
      </div>
    )
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true" aria-label="Chargement de l’équipe">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="skeleton h-64" />
      ))}
    </div>
  )
}
