/** Historique des modifications (F19) : formes de l'API, libellés et comparaison avant/après. */
export type AuditEntry = {
  id: number
  actor: string
  action: string
  targetType: string
  targetId: string
  detail: string | null
  before: string | null
  after: string | null
  createdAt: string
}

export type AuditPage = {
  content: AuditEntry[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export const targetTypeLabels: Record<string, string> = {
  role: 'Rôle',
  setting: 'Réglage',
  user: 'Compte',
  content: 'Contenu',
  document: 'Document',
  training: 'Formation',
  session: 'Rentrée',
  'team-member': 'Équipe',
  'contact-message': 'Message de contact',
  enrollment: 'Inscription',
  folder: 'Dossier',
  media: 'Média',
}

export const actionLabels: Record<string, string> = {
  ROLE_PERMISSIONS_UPDATED: 'Droits d’un rôle modifiés',
  SETTING_UPDATED: 'Réglage modifié',
  TRAINING_CREATED: 'Formation créée',
  TRAINING_UPDATED: 'Formation modifiée',
  TRAINING_PUBLISHED: 'Formation publiée',
  TRAINING_UNPUBLISHED: 'Formation dépubliée',
  TRAINING_DELETED: 'Formation supprimée',
  SESSION_CREATED: 'Rentrée créée',
  SESSION_UPDATED: 'Rentrée modifiée',
  SESSION_DELETED: 'Rentrée supprimée',
  TEAM_MEMBER_CREATED: 'Membre ajouté',
  TEAM_MEMBER_UPDATED: 'Membre modifié',
  TEAM_MEMBER_DELETED: 'Membre retiré',
  CONTACT_MESSAGE_RECEIVED: 'Message de contact reçu',
  CONTACT_MESSAGE_STATUS_CHANGED: 'Statut d’un message modifié',
  CONTACT_MESSAGE_DELETED: 'Message de contact supprimé',
  USER_CREATED: 'Compte créé',
  USER_UPDATED: 'Compte modifié',
  PASSWORD_CHANGED: 'Mot de passe modifié',
  PASSWORD_CHANGE_REFUSED: 'Changement de mot de passe refusé',
  PROFILE_UPDATED: 'Profil modifié',
  ENROLLMENT_CREATED: 'Inscription ajoutée',
  DOCUMENT_CREATED: 'Document ajouté',
  DOCUMENT_UPDATED: 'Document modifié',
  DOCUMENT_DELETED: 'Document supprimé',
  DOCUMENT_DOWNLOADED: 'Document téléchargé',
  FOLDER_CREATED: 'Dossier créé',
  MEDIA_CREATED: 'Média ajouté',
  MEDIA_UPDATED: 'Média modifié',
  MEDIA_DELETED: 'Média supprimé',
  ENROLLMENT_WITHDRAWN: 'Inscription retirée',
  TEAM_REORDERED: 'Ordre de l’équipe modifié',
  PAGE_CREATED: 'Page créée',
  PAGE_UPDATED: 'Page modifiée',
  PAGE_PUBLISHED: 'Page publiée',
  PAGE_UNPUBLISHED: 'Page dépubliée',
  PAGE_DELETED: 'Page supprimée',
  USER_UNLOCKED: 'Compte débloqué',
  PASSWORD_RESET: 'Mot de passe réinitialisé',
  PASSWORD_RESET_REQUESTED: 'Réinitialisation demandée',
  LOGIN_SUCCEEDED: 'Connexion réussie',
  LOGIN_FAILED: 'Connexion échouée',
  LOGIN_REFUSED_LOCKED: 'Connexion refusée (compte verrouillé)',
  ACCOUNT_LOCKED: 'Compte verrouillé',
  LOGOUT: 'Déconnexion',
}

export const labelOfAction = (action: string) => actionLabels[action] ?? action
export const labelOfTarget = (type: string) => targetTypeLabels[type] ?? type

export type DiffLine = { text: string; kind: 'same' | 'added' | 'removed' }

/** Compare deux valeurs ligne par ligne (une liste de droits tient une valeur par ligne). */
export function diffLines(before: string | null, after: string | null): DiffLine[] {
  const split = (value: string | null) => (value ? value.split('\n') : [])
  const previous = split(before)
  const next = split(after)
  const lines: DiffLine[] = [
    ...previous
      .filter((line) => !next.includes(line))
      .map((text) => ({ text, kind: 'removed' as const })),
    ...next
      .filter((line) => !previous.includes(line))
      .map((text) => ({ text, kind: 'added' as const })),
    ...next
      .filter((line) => previous.includes(line))
      .map((text) => ({ text, kind: 'same' as const })),
  ]
  return lines
}

export function auditQuery(filters: {
  actor: string
  targetType: string
  from: string
  to: string
  page: number
}) {
  const params = new URLSearchParams({ page: String(filters.page), size: '20' })
  if (filters.actor.trim()) params.set('actor', filters.actor.trim())
  if (filters.targetType) params.set('targetType', filters.targetType)
  if (filters.from) params.set('from', filters.from)
  if (filters.to) params.set('to', filters.to)
  return params.toString()
}
