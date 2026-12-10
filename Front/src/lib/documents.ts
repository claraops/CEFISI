import { api, downloadFile } from '@/lib/api'

export type DocCategory = 'PEDAGOGICAL' | 'ADMINISTRATIVE' | 'QUALITY' | 'COMPANY' | 'GUIDANCE'

export const categoryOptions: Array<{ value: DocCategory; label: string }> = [
  { value: 'PEDAGOGICAL', label: 'Pédagogique' },
  { value: 'ADMINISTRATIVE', label: 'Administratif' },
  { value: 'QUALITY', label: 'Qualité' },
  { value: 'COMPANY', label: 'Entreprise' },
  { value: 'GUIDANCE', label: 'Orientation' },
]

export const categoryLabel = (c: string) => categoryOptions.find((o) => o.value === c)?.label ?? c

export const visibilityRoles = [
  { value: 'STUDENT', label: 'Étudiant' },
  { value: 'TEACHER', label: 'Enseignant' },
  { value: 'ADMIN', label: 'Administrateur' },
  { value: 'SUPER_ADMIN', label: 'Super administrateur' },
] as const

export const ALLOWED_DOCUMENT_EXTENSIONS = ['pdf', 'docx', 'xlsx', 'pptx']
export const ALLOWED_MEDIA_EXTENSIONS = ['png', 'jpg', 'jpeg', 'webp', 'pdf']

export type ApiDocument = {
  id: number
  title: string
  description: string | null
  category: DocCategory
  type: string
  fileName: string
  fileSize: number
  folderId: number
  folderName: string
  authorId: number
  authorName: string | null
  visibility: string[]
  published: boolean
  downloadCount: number
  uploadedAt: string
  updatedAt: string | null
}

export type ApiFolder = { id: number; name: string; trainingId: number; trainingTitle: string; parentId: number | null }

export type FolderContent = {
  folder: ApiFolder
  path: ApiFolder[]
  children: ApiFolder[]
  documents: ApiDocument[]
  canManage: boolean
}

export type DocumentForm = {
  title: string
  description: string
  category: DocCategory
  folderId: number | null
  visibility: string[]
  published: boolean
}

export const emptyDocumentForm: DocumentForm = {
  title: '',
  description: '',
  category: 'PEDAGOGICAL',
  folderId: null,
  visibility: ['STUDENT', 'TEACHER', 'ADMIN', 'SUPER_ADMIN'],
  published: true,
}

export const toDocumentForm = (d: ApiDocument): DocumentForm => ({
  title: d.title,
  description: d.description ?? '',
  category: d.category,
  folderId: d.folderId,
  visibility: d.visibility,
  published: d.published,
})

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} o`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`
}

/** Validation côté navigateur seulement pour l'ergonomie : le serveur refait tous les contrôles. */
export function fileProblem(file: File, allowed: string[], maxMb: number): string | null {
  const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
  if (!allowed.includes(extension)) return `Format non accepté. Formats possibles : ${allowed.join(', ')}.`
  if (file.size > maxMb * 1024 * 1024) return `Fichier trop lourd (maximum ${maxMb} Mo).`
  return null
}

function multipart(data: unknown, file: File) {
  const body = new FormData()
  body.append('data', new Blob([JSON.stringify(data)], { type: 'application/json' }))
  body.append('file', file)
  return body
}

const payload = (f: DocumentForm) => ({ ...f, description: f.description.trim() || null })

export const documentsApi = {
  list: () => api.get<ApiDocument[]>('/documents'),
  folders: () => api.get<ApiFolder[]>('/folders'),
  folder: (id: number) => api.get<FolderContent>(`/folders/${id}`),
  createFolder: (name: string, trainingId: number, parentId: number | null = null) =>
    api.post<ApiFolder>('/folders', { name, trainingId, parentId }),
  upload: (f: DocumentForm, file: File) => api.post<ApiDocument>('/documents', multipart(payload(f), file)),
  update: (id: number, f: DocumentForm) => api.put<ApiDocument>(`/documents/${id}`, payload(f)),
  remove: (id: number) => api.delete(`/documents/${id}`),
  download: (d: ApiDocument) => downloadFile(`/documents/${d.id}/download`, d.fileName),
}

export type ApiMedia = {
  id: number
  name: string
  category: string
  type: string
  fileSize: number
  createdAt: string
  publicAccess: boolean
}

export type MediaForm = { name: string; category: string; publicAccess: boolean }

export const mediaApi = {
  list: () => api.get<ApiMedia[]>('/admin/media'),
  upload: (f: MediaForm, file: File) => api.post<ApiMedia>('/admin/media', multipart(f, file)),
  update: (id: number, f: MediaForm) => api.put<ApiMedia>(`/admin/media/${id}`, f),
  remove: (id: number) => api.delete(`/admin/media/${id}`),
  download: (m: ApiMedia) => downloadFile(`/admin/media/${m.id}/file`, `${m.name}.${m.type}`),
}
