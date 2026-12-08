import { env } from '@/config/env'
import { apiRequest, fetchRemoteDatabase } from '@/lib/api/client'
import { createSeedDatabase, DATABASE_VERSION } from '@/lib/db/seed'
import type {
  Database,
  DocumentRecord,
  FormationRecord,
  JournalEntry,
  MediaRecord,
  MessageRecord,
  MembreEquipe,
  Parametres,
  SessionRecord,
  Utilisateur,
} from '@/lib/db/types'

const STORAGE_KEY = 'cefisi.database.v2'

function canUseStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

function readStorage(): Database | null {
  if (!canUseStorage()) {
    return null
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return null
    }

    const parsed = JSON.parse(raw) as Partial<Database>
    if (parsed.version !== DATABASE_VERSION) {
      return null
    }

    const seed = createSeedDatabase()
    return {
      ...seed,
      ...parsed,
      parametres: { ...seed.parametres, ...(parsed.parametres ?? {}) },
      version: DATABASE_VERSION,
    }
  } catch {
    return null
  }
}

function persist(database: Database) {
  if (!canUseStorage()) {
    return
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(database))
  } catch {
    // Le quota peut être dépassé : l'application continue en mémoire.
  }
}

let state: Database = readStorage() ?? createSeedDatabase()
const listeners = new Set<() => void>()

let remoteEnabled = false
let remoteLoading: Promise<Database | null> | null = null

function commit(next: Database) {
  state = next
  persist(state)
  listeners.forEach((listener) => listener())
}

function update(mutator: (current: Database) => Database) {
  commit(mutator(state))
}

/** Une synchronisation distante n'a de sens que dans un navigateur connecté. */
function canSync() {
  return remoteEnabled && typeof window !== 'undefined'
}

function push(operation: () => Promise<unknown>) {
  if (!canSync()) {
    return
  }

  operation().catch((error) => {
    console.warn('[cefisi] Synchronisation API impossible, les données locales sont conservées.', error)
  })
}

function itemPath(path: string, id: string) {
  return `${path}/${encodeURIComponent(id)}`
}

function normalizeDatabase(database: Database): Database {
  const seed = createSeedDatabase()
  return {
    ...database,
    version: DATABASE_VERSION,
    parametres: { ...seed.parametres, ...(database.parametres ?? {}) },
  }
}

/** Installe une base reçue de l'API dans le magasin local (et notifie React). */
export function hydrate(database: Database) {
  commit(normalizeDatabase(database))
}

export function isRemoteEnabled() {
  return remoteEnabled
}

/**
 * Charge le contenu public depuis l'API. En cas d'absence de serveur, le site
 * continue avec les données locales.
 */
export async function initializeDatabase(): Promise<Database | null> {
  if (env.dataSource === 'local') {
    return null
  }

  if (!remoteLoading) {
    remoteLoading = fetchRemoteDatabase('public').then((database) => {
      if (database) {
        remoteEnabled = true
        hydrate(database)
      }
      return database
    })
    remoteLoading.finally(() => {
      remoteLoading = null
    })
  }

  return remoteLoading
}

/** Recharge la base complète après connexion (données réservées aux agents). */
export async function loadAuthenticatedDatabase(): Promise<Database | null> {
  if (env.dataSource === 'local') {
    return null
  }

  const database = await fetchRemoteDatabase('full')
  if (database) {
    remoteEnabled = true
    hydrate(database)
  }
  return database
}

export function generateId(prefix: string) {
  const random =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10)
  return `${prefix}-${random}`
}

function removeById<T extends { id: string }>(list: T[], id: string): T[] {
  return list.filter((current) => current.id !== id)
}

export const dataStore = {
  getSnapshot: () => state,
  subscribe: (listener: () => void) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  reset: () => {
    commit(createSeedDatabase())
    push(() => apiRequest('/admin/reset', { method: 'POST' }))
  },

  // Utilisateurs ------------------------------------------------------------
  addUtilisateur: (input: Omit<Utilisateur, 'id' | 'creeLe'>) => {
    const utilisateur: Utilisateur = {
      ...input,
      id: generateId('user'),
      creeLe: new Date().toISOString(),
    }
    update((current) => ({ ...current, utilisateurs: [utilisateur, ...current.utilisateurs] }))
    push(() => apiRequest('/users', { method: 'POST', body: utilisateur }))
    return utilisateur
  },
  updateUtilisateur: (id: string, patch: Partial<Utilisateur>) => {
    update((current) => ({
      ...current,
      utilisateurs: current.utilisateurs.map((user) =>
        user.id === id ? { ...user, ...patch, id } : user,
      ),
    }))
    const updated = state.utilisateurs.find((user) => user.id === id)
    if (updated) {
      push(() => apiRequest(itemPath('/users', id), { method: 'PUT', body: updated }))
    }
  },
  deleteUtilisateur: (id: string) => {
    update((current) => ({
      ...current,
      utilisateurs: removeById(current.utilisateurs, id),
    }))
    push(() => apiRequest(itemPath('/users', id), { method: 'DELETE' }))
  },

  // Formations --------------------------------------------------------------
  addFormation: (input: Omit<FormationRecord, 'updatedAt'>) => {
    const formation: FormationRecord = {
      ...input,
      updatedAt: new Date().toISOString(),
    }
    update((current) => ({
      ...current,
      formations: [formation, ...current.formations],
    }))
    push(() => apiRequest('/formations', { method: 'POST', body: formation }))
    return formation
  },
  updateFormation: (slug: string, patch: Partial<FormationRecord>) => {
    update((current) => ({
      ...current,
      formations: current.formations.map((formation) =>
        formation.slug === slug
          ? { ...formation, ...patch, slug, updatedAt: new Date().toISOString() }
          : formation,
      ),
    }))
    const updated = state.formations.find((formation) => formation.slug === slug)
    if (updated) {
      push(() => apiRequest(itemPath('/formations', slug), { method: 'PUT', body: updated }))
    }
  },
  deleteFormation: (slug: string) => {
    update((current) => ({
      ...current,
      formations: current.formations.filter((formation) => formation.slug !== slug),
      sessions: current.sessions.filter((session) => session.formationSlug !== slug),
    }))
    push(() => apiRequest(itemPath('/formations', slug), { method: 'DELETE' }))
  },

  // Sessions / rentrées -----------------------------------------------------
  addSession: (input: Omit<SessionRecord, 'id' | 'updatedAt'>) => {
    const session: SessionRecord = {
      ...input,
      id: generateId('session'),
      updatedAt: new Date().toISOString(),
    }
    update((current) => ({ ...current, sessions: [session, ...current.sessions] }))
    push(() => apiRequest('/sessions', { method: 'POST', body: session }))
    return session
  },
  updateSession: (id: string, patch: Partial<SessionRecord>) => {
    update((current) => ({
      ...current,
      sessions: current.sessions.map((session) =>
        session.id === id
          ? { ...session, ...patch, id, updatedAt: new Date().toISOString() }
          : session,
      ),
    }))
    const updated = state.sessions.find((session) => session.id === id)
    if (updated) {
      push(() => apiRequest(itemPath('/sessions', id), { method: 'PUT', body: updated }))
    }
  },
  deleteSession: (id: string) => {
    update((current) => ({
      ...current,
      sessions: removeById(current.sessions, id),
    }))
    push(() => apiRequest(itemPath('/sessions', id), { method: 'DELETE' }))
  },

  // Documents ---------------------------------------------------------------
  addDocument: (input: Omit<DocumentRecord, 'id' | 'creeLe' | 'majLe' | 'telechargements'>) => {
    const document: DocumentRecord = {
      ...input,
      id: generateId('doc'),
      creeLe: new Date().toISOString(),
      majLe: new Date().toISOString(),
      telechargements: 0,
    }
    update((current) => ({ ...current, documents: [document, ...current.documents] }))
    push(() => apiRequest('/documents', { method: 'POST', body: document }))
    return document
  },
  updateDocument: (id: string, patch: Partial<DocumentRecord>) => {
    update((current) => ({
      ...current,
      documents: current.documents.map((document) =>
        document.id === id
          ? { ...document, ...patch, id, majLe: new Date().toISOString() }
          : document,
      ),
    }))
    const updated = state.documents.find((document) => document.id === id)
    if (updated) {
      push(() => apiRequest(itemPath('/documents', id), { method: 'PUT', body: updated }))
    }
  },
  deleteDocument: (id: string) => {
    update((current) => ({
      ...current,
      documents: removeById(current.documents, id),
    }))
    push(() => apiRequest(itemPath('/documents', id), { method: 'DELETE' }))
  },
  incrementDocumentDownload: (id: string) => {
    update((current) => ({
      ...current,
      documents: current.documents.map((document) =>
        document.id === id
          ? { ...document, telechargements: document.telechargements + 1 }
          : document,
      ),
    }))
    push(() => apiRequest(`${itemPath('/documents', id)}/download`, { method: 'POST' }))
  },

  // Messages ----------------------------------------------------------------
  addMessage: (input: Omit<MessageRecord, 'id' | 'recuLe' | 'statut'>) => {
    const message: MessageRecord = {
      ...input,
      id: generateId('msg'),
      recuLe: new Date().toISOString(),
      statut: 'nouveau',
    }
    update((current) => ({ ...current, messages: [message, ...current.messages] }))
    push(() => apiRequest('/messages', { method: 'POST', body: message }))
    return message
  },
  updateMessage: (id: string, patch: Partial<MessageRecord>) => {
    update((current) => ({
      ...current,
      messages: current.messages.map((message) =>
        message.id === id ? { ...message, ...patch, id } : message,
      ),
    }))
    const updated = state.messages.find((message) => message.id === id)
    if (updated) {
      push(() => apiRequest(itemPath('/messages', id), { method: 'PUT', body: updated }))
    }
  },
  deleteMessage: (id: string) => {
    update((current) => ({
      ...current,
      messages: removeById(current.messages, id),
    }))
    push(() => apiRequest(itemPath('/messages', id), { method: 'DELETE' }))
  },

  // Équipe ------------------------------------------------------------------
  addMembre: (input: Omit<MembreEquipe, 'id'>) => {
    const membre: MembreEquipe = { ...input, id: generateId('membre') }
    update((current) => ({ ...current, equipe: [...current.equipe, membre] }))
    push(() => apiRequest('/team', { method: 'POST', body: membre }))
    return membre
  },
  updateMembre: (id: string, patch: Partial<MembreEquipe>) => {
    update((current) => ({
      ...current,
      equipe: current.equipe.map((membre) =>
        membre.id === id ? { ...membre, ...patch, id: membre.id } : membre,
      ),
    }))
    const updated = state.equipe.find((membre) => membre.id === id)
    if (updated) {
      push(() => apiRequest(itemPath('/team', id), { method: 'PUT', body: updated }))
    }
  },
  deleteMembre: (id: string) => {
    update((current) => ({
      ...current,
      equipe: removeById(current.equipe, id),
    }))
    push(() => apiRequest(itemPath('/team', id), { method: 'DELETE' }))
  },

  // Médias ------------------------------------------------------------------
  addMedia: (input: Omit<MediaRecord, 'id' | 'creeLe'>) => {
    const media: MediaRecord = {
      ...input,
      id: generateId('media'),
      creeLe: new Date().toISOString(),
    }
    update((current) => ({ ...current, medias: [media, ...current.medias] }))
    push(() => apiRequest('/media', { method: 'POST', body: media }))
    return media
  },
  deleteMedia: (id: string) => {
    update((current) => ({
      ...current,
      medias: removeById(current.medias, id),
    }))
    push(() => apiRequest(itemPath('/media', id), { method: 'DELETE' }))
  },

  // Paramètres --------------------------------------------------------------
  updateParametres: (patch: Partial<Parametres>) => {
    const parametres: Parametres = {
      ...state.parametres,
      ...patch,
      updatedAt: new Date().toISOString(),
    }
    update((current) => ({
      ...current,
      parametres,
    }))
    push(() => apiRequest('/settings', { method: 'PUT', body: parametres }))
  },

  // Journal -----------------------------------------------------------------
  addJournal: (entry: Omit<JournalEntry, 'id' | 'creeLe'> & { creeLe?: string }) => {
    const journalEntry: JournalEntry = {
      ...entry,
      id: generateId('log'),
      creeLe: entry.creeLe ?? new Date().toISOString(),
    }
    update((current) => ({
      ...current,
      journal: [journalEntry, ...current.journal].slice(0, 250),
    }))
    push(() => apiRequest('/journal', { method: 'POST', body: journalEntry }))
  },
  clearJournal: () => {
    update((current) => ({ ...current, journal: [] }))
    push(() => apiRequest('/journal', { method: 'DELETE' }))
  },
}

export type DataStore = typeof dataStore
