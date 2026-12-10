import { env } from '@/config/env'
import { api, ApiError } from '@/lib/api'
import type { Formation } from '@/data/formations'
import { formatDate, formatShortDate } from '@/lib/format'
import { useAsync } from '@/lib/useAsync'

/** Formes de l'API du catalogue (GET /api/trainings) et passage au type d'affichage `Formation`. */
export type ApiSessionLite = {
  id: number
  startDate: string
  endDate: string | null
  location: string | null
  mode: string
  status: string
  note: string | null
  placesLeft: number | null
}

export type ApiTraining = {
  id: number
  slug: string
  title: string
  shortTitle: string | null
  tagline: string | null
  description: string | null
  level: string
  levelBadge: string | null
  duration: string | null
  durationBadge: string | null
  price: string | null
  funding: string | null
  certification: string | null
  objectives: string[]
  targetAudience: string[]
  prerequisites: string[]
  outcomes: string[]
  evaluation: string[]
  blocks: { id: string; title: string; description: string }[]
  coverAccent: 'sky' | 'teal' | 'amber' | 'violet'
  brochure: string | null
  featured: boolean
  published: boolean
  status: 'OPEN' | 'SOON'
  updatedAt: string | null
  sessions: ApiSessionLite[]
}

export type CatalogFormation = Formation & {
  /** Adresse de la plaquette PDF publique, absente si aucune n'est liée. */
  brochureUrl: string | null
  featured: boolean
  sessions: ApiSessionLite[]
}

export function toFormation(t: ApiTraining): CatalogFormation {
  const next = t.sessions[0]
  const open = t.status === 'OPEN'
  return {
    brochureUrl: t.brochure?.startsWith('media:') ? `${env.apiBaseUrl}/media/${t.brochure.slice('media:'.length)}` : null,
    slug: t.slug,
    title: t.title,
    shortTitle: t.shortTitle ?? t.title,
    tagline: t.tagline ?? '',
    description: t.description ?? '',
    level: t.level,
    levelBadge: t.levelBadge ?? t.level,
    duration: t.duration ?? '',
    durationBadge: t.durationBadge ?? '',
    nextSession: next ? formatDate(next.startDate) : 'Prochainement',
    nextSessionShort: next ? formatShortDate(next.startDate) : 'À venir',
    price: t.price ?? 'Nous contacter',
    funding: t.funding ?? '',
    status: open ? 'open' : 'soon',
    statusLabel: open ? 'Rentrée ouverte' : 'Prochainement',
    objectives: t.objectives,
    targetAudience: t.targetAudience,
    prerequisites: t.prerequisites,
    blocks: t.blocks,
    outcomes: t.outcomes,
    evaluation: t.evaluation,
    certification: t.certification ?? '',
    featured: t.featured,
    sessions: t.sessions,
  }
}

let catalog: Promise<ApiTraining[]> | null = null

/** Une seule requête partagée par le menu, l'accueil et le catalogue ; un échec n'est pas mis en cache. */
function loadCatalog(): Promise<ApiTraining[]> {
  if (!catalog) {
    catalog = api.get<ApiTraining[]>('/trainings').catch((error) => {
      catalog = null
      throw error
    })
  }
  return catalog
}

export function resetCatalogCache() {
  catalog = null
}

export function usePublishedTrainings() {
  const state = useAsync(async () => (await loadCatalog()).map(toFormation))
  return state
}

/** Détail d'une formation ; `data` vaut null quand elle n'existe pas ou n'est pas publiée (404). */
export function useTraining(slug: string | undefined) {
  return useAsync(async () => {
    if (!slug) {
      return null
    }
    try {
      return toFormation(await api.get<ApiTraining>(`/trainings/${encodeURIComponent(slug)}`))
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        return null
      }
      throw error
    }
  })
}

/** Corps de POST/PUT /api/admin/trainings (TrainingForm côté back). */
export type TrainingForm = {
  title: string
  slug: string
  level: string
  shortTitle: string
  tagline: string
  description: string
  levelBadge: string
  duration: string
  durationBadge: string
  price: string
  funding: string
  certification: string
  objectives: string[]
  targetAudience: string[]
  prerequisites: string[]
  outcomes: string[]
  evaluation: string[]
  blocks: { id: string; title: string; description: string }[]
  coverAccent: ApiTraining['coverAccent']
  brochure: string
  featured: boolean
  published: boolean
}

export function toForm(t: ApiTraining): TrainingForm {
  return {
    title: t.title,
    slug: t.slug,
    level: t.level,
    shortTitle: t.shortTitle ?? '',
    tagline: t.tagline ?? '',
    description: t.description ?? '',
    levelBadge: t.levelBadge ?? '',
    duration: t.duration ?? '',
    durationBadge: t.durationBadge ?? '',
    price: t.price ?? '',
    funding: t.funding ?? '',
    certification: t.certification ?? '',
    objectives: t.objectives,
    targetAudience: t.targetAudience,
    prerequisites: t.prerequisites,
    outcomes: t.outcomes,
    evaluation: t.evaluation,
    blocks: t.blocks,
    coverAccent: t.coverAccent,
    brochure: t.brochure ?? '',
    featured: t.featured,
    published: t.published,
  }
}

export const emptyTrainingForm: TrainingForm = {
  title: '',
  slug: '',
  level: '',
  shortTitle: '',
  tagline: '',
  description: '',
  levelBadge: '',
  duration: '',
  durationBadge: '',
  price: '',
  funding: '',
  certification: '',
  objectives: [],
  targetAudience: [],
  prerequisites: [],
  outcomes: [],
  evaluation: [],
  blocks: [],
  coverAccent: 'sky',
  brochure: '',
  featured: false,
  published: false,
}

export const trainingAdmin = {
  list: () => api.get<ApiTraining[]>('/admin/trainings'),
  create: (form: TrainingForm) => api.post<ApiTraining>('/admin/trainings', form),
  update: (slug: string, form: TrainingForm) =>
    api.put<ApiTraining>(`/admin/trainings/${encodeURIComponent(slug)}`, form),
  setPublished: (slug: string, published: boolean) =>
    api.patch<ApiTraining>(`/admin/trainings/${encodeURIComponent(slug)}/published`, { published }),
  remove: (slug: string) => api.delete(`/admin/trainings/${encodeURIComponent(slug)}`),
}

/** Une ligne par élément dans les champs de liste du formulaire. */
export const toLines = (values: string[]) => values.join('\n')
export const fromLines = (text: string) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

const modeLabels: Record<string, string> = { ONSITE: 'Présentiel', HYBRID: 'Hybride', REMOTE: 'Distanciel' }

export const modeLabel = (mode: string) => modeLabels[mode] ?? mode

export function availabilityLabel(session: ApiSessionLite): string {
  if (session.status === 'FULL') return 'Complet'
  if (session.status === 'WAITLIST') return 'Liste d’attente'
  if (session.placesLeft === null) return 'Places disponibles'
  return `${session.placesLeft} ${session.placesLeft > 1 ? 'places restantes' : 'place restante'}`
}

export type AdminSession = {
  id: number
  trainingSlug: string
  trainingTitle: string
  startDate: string
  endDate: string | null
  location: string | null
  status: 'OPEN' | 'WAITLIST' | 'FULL'
  mode: 'ONSITE' | 'HYBRID' | 'REMOTE'
  capacity: number
  enrolled: number
  note: string | null
  published: boolean
}

export type SessionForm = {
  trainingSlug: string
  startDate: string
  endDate: string
  location: string
  status: AdminSession['status']
  mode: AdminSession['mode']
  capacity: number
  note: string
  published: boolean
}

export const sessionAdmin = {
  list: () => api.get<AdminSession[]>('/admin/sessions'),
  create: (f: SessionForm) => api.post<AdminSession>('/admin/sessions', toBody(f)),
  update: (id: number, f: SessionForm) => api.put<AdminSession>(`/admin/sessions/${id}`, toBody(f)),
  remove: (id: number) => api.delete(`/admin/sessions/${id}`),
}

// Les champs date vides doivent partir en null, pas en chaîne vide.
const toBody = (f: SessionForm) => ({ ...f, endDate: f.endDate || null })

export const sessionStatusLabels: Record<AdminSession['status'], string> = {
  OPEN: 'Ouverte',
  WAITLIST: 'Liste d’attente',
  FULL: 'Complète',
}
export const sessionModes: AdminSession['mode'][] = ['ONSITE', 'HYBRID', 'REMOTE']
