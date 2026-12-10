import { useCallback, useRef, useState } from 'react'
import { ApiError } from '@/lib/api'

export type MutationState = { saving: boolean; error: string | null }

/** Lance une écriture, attend la réponse du serveur et expose l'erreur lisible ; jamais de mise à jour optimiste. */
export function useMutation<Args extends unknown[], Result>(
  action: (...args: Args) => Promise<Result>,
) {
  const [state, setState] = useState<MutationState>({ saving: false, error: null })
  // Toujours la dernière action : sinon `run` garderait les valeurs du formulaire du premier rendu.
  const latest = useRef(action)
  latest.current = action

  const run = useCallback(
    async (...args: Args): Promise<Result | null> => {
      setState({ saving: true, error: null })
      try {
        const result = await latest.current(...args)
        setState({ saving: false, error: null })
        return result
      } catch (error) {
        const message =
          error instanceof ApiError &&
          error.status >= 400 &&
          error.status < 500 &&
          error.status !== 401
            ? error.message
            : 'Une erreur est survenue, réessayez dans un instant.'
        setState({ saving: false, error: message })
        return null
      }
    },
    [],
  )

  return { ...state, run, clearError: () => setState((s) => ({ ...s, error: null })) }
}
