import { useDatabase } from '@/lib/db/useDatabase'
import type { Role } from '@/lib/db/types'

/** Sélecteurs partagés entre le site public, le back-office et l'intranet. */

export function usePublishedFormations() {
  const database = useDatabase()
  return database.formations.filter((formation) => formation.published)
}

export function useFormationBySlug(slug: string | undefined) {
  const database = useDatabase()
  return database.formations.find(
    (formation) => formation.slug === slug && formation.published,
  )
}

export function usePublishedSessions() {
  const database = useDatabase()
  return [...database.sessions]
    .filter((session) => session.published)
    .sort((a, b) => a.date.localeCompare(b.date))
}

export function usePublicTeam() {
  const database = useDatabase()
  return [...database.equipe]
    .filter((member) => member.publie)
    .sort((a, b) => a.ordre - b.ordre)
}

export function useSettings() {
  const database = useDatabase()
  return database.parametres
}

export function useSessionDocuments(role: Role | undefined) {
  const database = useDatabase()

  return database.documents.filter((document) => {
    if (!document.publie || !role) {
      return false
    }

    return document.visibilite.includes(role)
  })
}

export function unreadMessageCount(database: ReturnType<typeof useDatabase>) {
  return database.messages.filter((message) => message.statut === 'nouveau').length
}
