import { useSyncExternalStore } from 'react'
import { dataStore } from '@/lib/db/store'
import type { Database } from '@/lib/db/types'

/**
 * Abonnement React au magasin de données local.
 * Le jour où l'API arrive, seul `dataStore` change : les composants restent identiques.
 */
export function useDatabase(): Database {
  return useSyncExternalStore(dataStore.subscribe, dataStore.getSnapshot, dataStore.getSnapshot)
}
