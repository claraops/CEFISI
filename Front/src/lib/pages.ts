import { api, ApiError } from '@/lib/api'
import { useAsync } from '@/lib/useAsync'

/** Pages éditoriales : formes de l'API. Le contenu est du texte brut, jamais du HTML. */
export type ApiPage = {
  id: number
  slug: string
  title: string
  content: string | null
  published: boolean
  updatedAt: string | null
  system: boolean
}

export type PageLink = { slug: string; title: string }

/** Les pages légales gardent leurs adresses françaises ; les autres vivent sous /pages/{slug}. */
const legalPaths: Record<string, string> = {
  'legal-notice': '/mentions-legales',
  'privacy-policy': '/politique-de-confidentialite',
}

export const pagePath = (slug: string) => legalPaths[slug] ?? `/pages/${slug}`

/** `null` quand la page n'existe pas ou n'est pas publiée (404), erreur pour tout le reste. */
export function usePublicPage(slug: string) {
  return useAsync(async () => {
    try {
      return await api.get<ApiPage>(`/pages/${encodeURIComponent(slug)}`)
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null
      throw error
    }
  })
}

export const usePageLinks = () => useAsync(() => api.get<PageLink[]>('/pages'))

export type PageForm = { slug: string; title: string; content: string; published: boolean }

export const emptyPageForm: PageForm = { slug: '', title: '', content: '', published: false }

export const toPageForm = (p: ApiPage): PageForm => ({
  slug: p.slug,
  title: p.title,
  content: p.content ?? '',
  published: p.published,
})

/** Adresse proposée depuis le titre : minuscules, chiffres et tirets. */
export const slugify = (title: string) =>
  title
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 150)

export const pagesAdmin = {
  list: () => api.get<ApiPage[]>('/admin/pages'),
  create: (f: PageForm) => api.post<ApiPage>('/admin/pages', f),
  update: (id: number, f: PageForm) =>
    api.put<ApiPage>(`/admin/pages/${id}`, { title: f.title, content: f.content, published: f.published }),
  remove: (id: number) => api.delete(`/admin/pages/${id}`),
}

export type ContentBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] }

/** Texte structuré minimal : `## Titre`, `- puce`, paragraphes séparés par une ligne vide. */
export function parseContent(content: string): ContentBlock[] {
  return content
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .flatMap<ContentBlock>((chunk) => {
      const lines = chunk.split('\n').map((l) => l.trim())
      const blocks: ContentBlock[] = []
      let rest: string[] = []
      const flush = () => {
        if (!rest.length) return
        if (rest.every((l) => l.startsWith('- '))) {
          blocks.push({ type: 'list', items: rest.map((l) => l.slice(2)) })
        } else {
          blocks.push({ type: 'paragraph', text: rest.join(' ') })
        }
        rest = []
      }
      for (const line of lines) {
        if (line.startsWith('## ')) {
          flush()
          blocks.push({ type: 'heading', text: line.slice(3) })
        } else {
          rest.push(line)
        }
      }
      flush()
      return blocks
    })
}
