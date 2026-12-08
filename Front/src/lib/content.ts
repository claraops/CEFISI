import { useDatabase } from '@/lib/db/useDatabase'
import type { Role } from '@/lib/db/types'

/** Sélecteurs partagés entre le site public, le back-office et l'intranet. */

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
