import { env } from '@/config/env'
import { api } from '@/lib/api'
import { assets, teamPhotos } from '@/config/assets'
import { useAsync } from '@/lib/useAsync'

/** Équipe : formes de l'API et passage au type d'affichage utilisé par les pages publiques. */
export type ApiTeamMember = {
  id: number
  name: string
  position: string
  biography: string | null
  photo: string | null
  focus: string | null
  expertise: string[]
  leadership: boolean
  sortOrder: number
  published: boolean
}

export type TeamView = {
  id: string
  name: string
  role: string
  focus: string
  bio: string
  expertise: string[]
  photo: string
  leadership: boolean
}

/** Clé de portrait livrée avec le site, ou URL https ; sinon le logo sert de repli. */
export function resolvePhoto(photo: string | null): string {
  if (!photo) return assets.logo
  if (photo.startsWith('https://')) return photo
  if (photo.startsWith('media:')) return `${env.apiBaseUrl}/media/${photo.slice('media:'.length)}`
  return (teamPhotos as Record<string, string>)[photo] ?? assets.logo
}

export function toTeamView(m: ApiTeamMember): TeamView {
  return {
    id: `membre-${m.id}`,
    name: m.name,
    role: m.position,
    focus: m.focus ?? '',
    bio: m.biography ?? '',
    expertise: m.expertise,
    photo: resolvePhoto(m.photo),
    leadership: m.leadership,
  }
}

let cache: Promise<TeamView[]> | null = null

export function resetTeamCache() {
  cache = null
}

/** Une requête partagée par l'accueil, la recherche et la page Équipe ; un échec n'est pas mis en cache. */
export function usePublicTeam() {
  return useAsync(() => {
    if (!cache) {
      cache = api
        .get<ApiTeamMember[]>('/team-members')
        .then((list) => list.map(toTeamView))
        .catch((error) => {
          cache = null
          throw error
        })
    }
    return cache
  })
}

export type TeamForm = {
  name: string
  position: string
  biography: string
  photo: string
  focus: string
  expertise: string[]
  leadership: boolean
  published: boolean
}

export const emptyTeamForm: TeamForm = {
  name: '',
  position: '',
  biography: '',
  photo: '',
  focus: '',
  expertise: [],
  leadership: false,
  published: true,
}

export const toTeamForm = (m: ApiTeamMember): TeamForm => ({
  name: m.name,
  position: m.position,
  biography: m.biography ?? '',
  photo: m.photo ?? '',
  focus: m.focus ?? '',
  expertise: m.expertise,
  leadership: m.leadership,
  published: m.published,
})

export const teamAdmin = {
  list: () => api.get<ApiTeamMember[]>('/admin/team-members'),
  create: (f: TeamForm) => api.post<ApiTeamMember>('/admin/team-members', f),
  update: (id: number, f: TeamForm) => api.put<ApiTeamMember>(`/admin/team-members/${id}`, f),
  remove: (id: number) => api.delete(`/admin/team-members/${id}`),
  reorder: (ids: number[]) => api.put<ApiTeamMember[]>('/admin/team-members/order', { ids }),
}

/** Échange deux voisins ; renvoie la même liste si le déplacement sort des bornes. */
export function moveId(ids: number[], id: number, direction: -1 | 1): number[] {
  const from = ids.indexOf(id)
  const to = from + direction
  if (from < 0 || to < 0 || to >= ids.length) return ids
  const next = [...ids]
  ;[next[from], next[to]] = [next[to], next[from]]
  return next
}
