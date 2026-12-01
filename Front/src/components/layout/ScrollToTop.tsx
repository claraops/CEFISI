import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Replace la vue en haut de page à chaque changement de route.
 */
export function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [pathname])

  return null
}
