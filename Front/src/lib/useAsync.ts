import { useCallback, useEffect, useState } from 'react'

export type AsyncState<T> =
  { status: 'loading'; data: null } | { status: 'error'; data: null } | { status: 'ready'; data: T }

/** Charge une donnée au montage ; `retry` relance après une erreur. */
export function useAsync<T>(loader: () => Promise<T>): AsyncState<T> & { retry: () => void } {
  const [state, setState] = useState<AsyncState<T>>({ status: 'loading', data: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    loader().then(
      (data) => {
        if (!cancelled) setState({ status: 'ready', data })
      },
      () => {
        if (!cancelled) setState({ status: 'error', data: null })
      },
    )
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt])

  const retry = useCallback(() => {
    setState({ status: 'loading', data: null })
    setAttempt((value) => value + 1)
  }, [])

  return { ...state, retry }
}
