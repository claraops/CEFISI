import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Replace la vue en haut de page à chaque changement de route,
 * ou sur l’ancre demandée lorsqu’un lien pointe vers un profil ou une section.
 */
export function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
      return
    }

    const id = decodeURIComponent(hash.slice(1))
    let cancelled = false
    let attempts = 0

    const reveal = () => {
      if (cancelled) return
      const target = document.getElementById(id)
      if (target) {
        target.scrollIntoView({ behavior: 'instant', block: 'start' })
        return
      }
      attempts += 1
      if (attempts < 120) requestAnimationFrame(reveal)
    }

    reveal()
    return () => {
      cancelled = true
    }
  }, [pathname, hash])

  return null
}
