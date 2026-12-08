import type { Formation } from '@/data/formations'
import type { TeamMember } from '@/data/equipe'

/**
 * Modèle de données du back-office CEFISI.
 *
 * Toutes les entités sont persistées dans le navigateur (localStorage) tant que
 * l'API n'est pas disponible. La forme est volontairement proche des ressources
 * REST attendues pour que le remplacement de `dataStore` par des appels réseau
 * ne change pas les écrans.
 */

export type Role = 'super_admin' | 'admin' | 'enseignant' | 'etudiant'

export const roleLabels: Record<Role, string> = {
  super_admin: 'Super administrateur',
  admin: 'Administrateur',
  enseignant: 'Enseignant',
  etudiant: 'Étudiant',
}

export const roleDescriptions: Record<Role, string> = {
  super_admin: 'Accès complet, gestion des comptes et de la configuration.',
  admin: 'Gestion des contenus, documents, messages et utilisateurs.',
  enseignant: 'Consultation et publication des documents pédagogiques.',
  etudiant: 'Consultation des documents autorisés à son parcours.',
}

export type UserStatus = 'actif' | 'inactif' | 'bloque'

export type Utilisateur = {
  id: string
  prenom: string
  nom: string
  email: string
  /** Démonstration uniquement : le mot de passe sera géré par le serveur d'authentification. */
  motDePasse: string
  role: Role
  statut: UserStatus
  telephone?: string
  poste?: string
  creeLe: string
  derniereConnexion?: string
}

export type FormationRecord = Formation & {
  published: boolean
  featured: boolean
  coverAccent: 'sky' | 'teal' | 'amber' | 'violet'
  updatedAt: string
}

export type SessionStatus = 'ouverte' | 'complete' | 'bientot'
export type SessionMode = 'Présentiel' | 'Hybride' | 'Distanciel'

export type SessionRecord = {
  id: string
  formationSlug: string
  date: string
  label: string
  mode: SessionMode
  places: number
  inscrits: number
  statut: SessionStatus
  note?: string
  published: boolean
  updatedAt: string
}

export type DocumentCategory =
  | 'pedagogique'
  | 'administratif'
  | 'qualite'
  | 'entreprise'
  | 'orientation'

export const documentCategoryLabels: Record<DocumentCategory, string> = {
  pedagogique: 'Pédagogique',
  administratif: 'Administratif',
  qualite: 'Qualité',
  entreprise: 'Entreprise',
  orientation: 'Orientation',
}

export type DocumentFileType = 'pdf' | 'docx' | 'xlsx' | 'pptx' | 'lien'

export type DocumentRecord = {
  id: string
  titre: string
  description: string
  categorie: DocumentCategory
  fichier: string
  taille: string
  type: DocumentFileType
  url: string
  visibilite: Role[]
  publie: boolean
  auteurId: string
  creeLe: string
  majLe: string
  telechargements: number
}

export type MessageStatus = 'nouveau' | 'lu' | 'archive'

export type MessageRecord = {
  id: string
  nom: string
  email: string
  telephone?: string
  sujet: string
  message: string
  statut: MessageStatus
  recuLe: string
  traiteLe?: string
  reponse?: string
}

export type MembreEquipe = Omit<TeamMember, 'id'> & {
  id: string
  ordre: number
  publie: boolean
}

export type MediaRecord = {
  id: string
  nom: string
  url: string
  type: 'image' | 'document'
  categorie: string
  taille: string
  creeLe: string
}

export type Parametres = {
  nomSite: string
  accroche: string
  email: string
  telephone: string
  whatsapp: string
  adresse: string
  latitude: number
  longitude: number
  candidatureUrl: string
  infoMeetingUrl: string
  linkedinUrl: string
  annonceActive: boolean
  annonceTexte: string
  maintenance: boolean
  updatedAt: string
}

export type JournalType =
  | 'connexion'
  | 'contenu'
  | 'document'
  | 'utilisateur'
  | 'message'
  | 'systeme'

export type JournalEntry = {
  id: string
  type: JournalType
  action: string
  cible: string
  acteurId?: string
  acteurNom: string
  creeLe: string
  statut?: 'succes' | 'echec'
}

export type Database = {
  version: number
  utilisateurs: Utilisateur[]
  formations: FormationRecord[]
  sessions: SessionRecord[]
  documents: DocumentRecord[]
  messages: MessageRecord[]
  equipe: MembreEquipe[]
  medias: MediaRecord[]
  parametres: Parametres
  journal: JournalEntry[]
  /** Droits par rôle (codes `FONCTIONNALITE:ACTION`), voir `lib/db/permissions.ts`. */
  droits: Record<Role, string[]>
}
