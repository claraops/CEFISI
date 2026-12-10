import { api } from '@/lib/api'
import type { PublicSettings } from '@/lib/home'
import { useAsync } from '@/lib/useAsync'

let pending: Promise<PublicSettings> | null = null

/** Une seule requête partagée par toutes les sections de l'accueil ; un échec n'est pas mis en cache. */
function load(): Promise<PublicSettings> {
  if (!pending) {
    pending = api.get<PublicSettings>('/settings/public').catch((error) => {
      pending = null
      throw error
    })
  }
  return pending
}

/** À appeler après une modification des réglages pour que le site public relise la nouvelle valeur. */
export function resetPublicSettingsCache() {
  pending = null
}

export function usePublicSettings() {
  return useAsync(load)
}
