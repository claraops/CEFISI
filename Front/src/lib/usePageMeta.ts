import { useEffect } from 'react'
import { env } from '@/config/env'

type PageMeta = {
  title: string
  description?: string
}

/**
 * Met à jour le titre du document et la meta description à chaque page.
 * Les valeurs restent locales : aucun contenu utilisateur n'est injecté en HTML.
 */
export function usePageMeta({ title, description }: PageMeta) {
  useEffect(() => {
    const fullTitle = title.includes(env.siteName) ? title : `${title} · ${env.siteName}`
    document.title = fullTitle

    if (!description) {
      return
    }

    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')

    if (!meta) {
      meta = document.createElement('meta')
      meta.setAttribute('name', 'description')
      document.head.appendChild(meta)
    }

    meta.setAttribute('content', description)
  }, [title, description])
}
