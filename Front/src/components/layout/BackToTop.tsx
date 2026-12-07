import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'

export function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > 640)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  if (!visible) {
    return null
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  return (
    <button
      type="button"
      onClick={() =>
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' })
      }
      className="fixed right-5 bottom-5 z-40 inline-flex size-11 items-center justify-center rounded border border-brand-line bg-white text-ink shadow-soft hover:border-slate-400 hover:text-primary md:right-8 md:bottom-8"
      aria-label="Revenir en haut de la page"
    >
      <ArrowUp className="size-4" aria-hidden="true" />
    </button>
  )
}
