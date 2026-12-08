import type { ReactNode } from 'react'
import { Button } from '@/components/ui/Button'
import type { AsyncState } from '@/lib/useAsync'

type Props<T> = {
  state: AsyncState<T> & { retry: () => void }
  skeleton: ReactNode
  errorMessage: string
  isEmpty?: (data: T) => boolean
  empty?: ReactNode
  children: (data: T) => ReactNode
}

/** Les trois états d'un chargement (squelette, erreur avec Réessayer, vide) au même endroit pour toutes les pages. */
export function AsyncBoundary<T>({
  state,
  skeleton,
  errorMessage,
  isEmpty,
  empty,
  children,
}: Props<T>) {
  if (state.status === 'loading') {
    return <>{skeleton}</>
  }
  if (state.status === 'error') {
    return (
      <div role="alert" className="alert alert-error alert-soft items-start text-sm">
        <div className="flex flex-col gap-2">
          <span>{errorMessage}</span>
          <div>
            <Button variant="secondary" size="sm" onClick={state.retry}>
              Réessayer
            </Button>
          </div>
        </div>
      </div>
    )
  }
  if (isEmpty?.(state.data)) {
    return <>{empty}</>
  }
  return <>{children(state.data)}</>
}
