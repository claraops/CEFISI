import { lockedRole } from '@/lib/db/permissions'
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
  Role,
  SessionRecord,
  Utilisateur,
} from '@/lib/db/types'
import { roleLabels } from '@/lib/db/types'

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
      droits: { ...seed.droits, ...(parsed.droits ?? {}) },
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

function commit(next: Database) {
  state = next
  persist(state)
  listeners.forEach((listener) => listener())
}

function update(mutator: (current: Database) => Database) {
  commit(mutator(state))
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
  reset: () => commit(createSeedDatabase()),

  // Utilisateurs ------------------------------------------------------------
  addUtilisateur: (input: Omit<Utilisateur, 'id' | 'creeLe'>) => {
    const utilisateur: Utilisateur = {
      ...input,
      id: generateId('user'),
      creeLe: new Date().toISOString(),
    }
    update((current) => ({ ...current, utilisateurs: [utilisateur, ...current.utilisateurs] }))
    return utilisateur
  },
  updateUtilisateur: (id: string, patch: Partial<Utilisateur>) => {
    update((current) => ({
      ...current,
      utilisateurs: current.utilisateurs.map((user) =>
        user.id === id ? { ...user, ...patch, id } : user,
      ),
    }))
  },
  deleteUtilisateur: (id: string) => {
    update((current) => ({
      ...current,
      utilisateurs: removeById(current.utilisateurs, id),
    }))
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
  },
  deleteFormation: (slug: string) => {
    update((current) => ({
      ...current,
      formations: current.formations.filter((formation) => formation.slug !== slug),
      sessions: current.sessions.filter((session) => session.formationSlug !== slug),
    }))
  },

  // Sessions / rentrées -----------------------------------------------------
  addSession: (input: Omit<SessionRecord, 'id' | 'updatedAt'>) => {
    const session: SessionRecord = {
      ...input,
      id: generateId('session'),
      updatedAt: new Date().toISOString(),
    }
    update((current) => ({ ...current, sessions: [session, ...current.sessions] }))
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
  },
  deleteSession: (id: string) => {
    update((current) => ({
      ...current,
      sessions: removeById(current.sessions, id),
    }))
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
  },
  deleteDocument: (id: string) => {
    update((current) => ({
      ...current,
      documents: removeById(current.documents, id),
    }))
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
    return message
  },
  updateMessage: (id: string, patch: Partial<MessageRecord>) => {
    update((current) => ({
      ...current,
      messages: current.messages.map((message) =>
        message.id === id ? { ...message, ...patch, id } : message,
      ),
    }))
  },
  deleteMessage: (id: string) => {
    update((current) => ({
      ...current,
      messages: removeById(current.messages, id),
    }))
  },

  // Équipe ------------------------------------------------------------------
  addMembre: (input: Omit<MembreEquipe, 'id'>) => {
    const membre: MembreEquipe = { ...input, id: generateId('membre') }
    update((current) => ({ ...current, equipe: [...current.equipe, membre] }))
    return membre
  },
  updateMembre: (id: string, patch: Partial<MembreEquipe>) => {
    update((current) => ({
      ...current,
      equipe: current.equipe.map((membre) =>
        membre.id === id ? { ...membre, ...patch, id: membre.id } : membre,
      ),
    }))
  },
  deleteMembre: (id: string) => {
    update((current) => ({
      ...current,
      equipe: removeById(current.equipe, id),
    }))
  },

  // Médias ------------------------------------------------------------------
  addMedia: (input: Omit<MediaRecord, 'id' | 'creeLe'>) => {
    const media: MediaRecord = {
      ...input,
      id: generateId('media'),
      creeLe: new Date().toISOString(),
    }
    update((current) => ({ ...current, medias: [media, ...current.medias] }))
    return media
  },
  deleteMedia: (id: string) => {
    update((current) => ({
      ...current,
      medias: removeById(current.medias, id),
    }))
  },

  // Paramètres --------------------------------------------------------------
  updateParametres: (patch: Partial<Parametres>) => {
    update((current) => ({
      ...current,
      parametres: {
        ...current.parametres,
        ...patch,
        updatedAt: new Date().toISOString(),
      },
    }))
  },

  // Droits par rôle ----------------------------------------------------------
  /** Remplace les droits d'un rôle. Le super admin est verrouillé (il garde tous ses droits). */
  setRolePermissions: (role: Role, codes: string[], acteurNom: string, acteurId?: string) => {
    if (role === lockedRole) {
      return false
    }
    const next = [...new Set(codes)].sort()
    update((current) => ({ ...current, droits: { ...current.droits, [role]: next } }))
    dataStore.addJournal({
      type: 'systeme',
      action: 'Droits modifiés',
      cible: roleLabels[role],
      acteurNom,
      acteurId,
      statut: 'succes',
    })
    return true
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
  },
  clearJournal: () => {
    update((current) => ({ ...current, journal: [] }))
  },
}

export type DataStore = typeof dataStore
