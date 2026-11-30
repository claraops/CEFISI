import { useMemo, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import {
  Download,
  FileSpreadsheet,
  FileText,
  Film,
  FolderOpen,
  Link2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react'
import { useAuth } from '@/lib/auth/AuthProvider'
import { dataStore } from '@/lib/db/store'
import { useDatabase } from '@/lib/db/useDatabase'
import {
  documentCategoryLabels,
  roleLabels,
  type DocumentCategory,
  type DocumentFileType,
  type DocumentRecord,
  type Role,
} from '@/lib/db/types'
import { formatDate } from '@/lib/format'
import {
  AdminPageHeader,
  EmptyState,
  Field,
  Modal,
  Panel,
  Toggle,
  fieldClassName,
  textareaClassName,
} from '@/components/admin/AdminUI'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'

const roles: Role[] = ['super_admin', 'admin', 'enseignant', 'etudiant']

const categories: DocumentCategory[] = [
  'pedagogique',
  'administratif',
  'qualite',
  'entreprise',
  'orientation',
]

const fileTypeLabels: Record<DocumentFileType, string> = {
  pdf: 'PDF',
  docx: 'Word',
  xlsx: 'Excel',
  pptx: 'PowerPoint',
  lien: 'Lien',
}

const categoryTone: Record<DocumentCategory, string> = {
  pedagogique: 'bg-sky-100 text-sky-800',
  administratif: 'bg-slate-100 text-slate-700',
  qualite: 'bg-teal-100 text-teal-800',
  entreprise: 'bg-violet-100 text-violet-800',
  orientation: 'bg-amber-100 text-amber-800',
}

type DocumentDraft = {
  titre: string
  description: string
  categorie: DocumentCategory
  fichier: string
  taille: string
  type: DocumentFileType
  url: string
  visibilite: Role[]
  publie: boolean
}

function emptyDraft(): DocumentDraft {
  return {
    titre: '',
    description: '',
    categorie: 'pedagogique',
    fichier: '',
    taille: '',
    type: 'pdf',
    url: '',
    visibilite: ['super_admin', 'admin', 'enseignant', 'etudiant'],
    publie: true,
  }
}

function fileTypeFromName(name: string): DocumentFileType {
  const extension = name.split('.').pop()?.toLowerCase()

  if (extension === 'doc' || extension === 'docx') return 'docx'
  if (extension === 'xls' || extension === 'xlsx') return 'xlsx'
  if (extension === 'ppt' || extension === 'pptx') return 'pptx'
  return 'pdf'
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} o`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`
}

export function DocumentsAdminPage({ variant = 'admin' }: { variant?: 'admin' | 'intranet' }) {
  const { user } = useAuth()
  const database = useDatabase()
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'toutes' | DocumentCategory>('toutes')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editing, setEditing] = useState<DocumentRecord | null>(null)
  const [draft, setDraft] = useState<DocumentDraft>(emptyDraft)
  const [notice, setNotice] = useState('')

  const isAdmin = variant === 'admin'

  const documents = useMemo(() => {
    const source = isAdmin
      ? database.documents
      : database.documents.filter(
          (document) =>
            document.publie &&
            user !== null &&
            document.visibilite.includes(user.role as Role),
        )

    const normalized = query.trim().toLowerCase()

    return [...source]
      .filter((document) => category === 'toutes' || document.categorie === category)
      .filter((document) =>
        normalized === ''
          ? true
          : [document.titre, document.description, document.fichier]
              .join(' ')
              .toLowerCase()
              .includes(normalized),
      )
      .sort((a, b) => b.majLe.localeCompare(a.majLe))
  }, [category, database.documents, isAdmin, query, user])

  function openCreate() {
    setEditing(null)
    setDraft(emptyDraft())
    setIsModalOpen(true)
  }

  function openEdit(document: DocumentRecord) {
    setEditing(document)
    setDraft({
      titre: document.titre,
      description: document.description,
      categorie: document.categorie,
      fichier: document.fichier,
      taille: document.taille,
      type: document.type,
      url: document.url,
      visibilite: document.visibilite,
      publie: document.publie,
    })
    setIsModalOpen(true)
  }

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    const applyFile = (url: string) => {
      setDraft((current) => ({
        ...current,
        fichier: file.name,
        taille: formatFileSize(file.size),
        type: fileTypeFromName(file.name),
        url,
        titre: current.titre || file.name.replace(/\.[^.]+$/, ''),
      }))
    }

    if (file.size > 1_200_000) {
      applyFile('')
      setNotice(
        'Fichier supérieur à 1,2 Mo : seules les métadonnées sont conservées dans cette démonstration locale.',
      )
      return
    }

    const reader = new FileReader()
    reader.onload = () => applyFile(typeof reader.result === 'string' ? reader.result : '')
    reader.readAsDataURL(file)
  }

  function handleSubmit() {
    if (draft.titre.trim() === '') {
      setNotice('Le titre du document est obligatoire.')
      return
    }

    if (editing) {
      dataStore.updateDocument(editing.id, draft)
    } else {
      dataStore.addDocument({
        ...draft,
        auteurId: user?.id ?? 'user-admin',
      })
    }

    dataStore.addJournal({
      type: 'document',
      action: editing ? 'Mise à jour d’un document' : 'Ajout d’un document',
      cible: draft.titre,
      acteurId: user?.id,
      acteurNom: user ? `${user.prenom} ${user.nom}` : 'Administrateur',
      statut: 'succes',
    })

    setIsModalOpen(false)
    setEditing(null)
    setDraft(emptyDraft())
  }

  function handleDownload(document: DocumentRecord) {
    dataStore.incrementDocumentDownload(document.id)

    if (document.url.startsWith('data:')) {
      const link = window.document.createElement('a')
      link.href = document.url
      link.download = document.fichier
      link.click()
      return
    }

    setNotice(
      `« ${document.fichier} » est un document de démonstration. Le fichier réel sera servi par l’API une fois le back-end branché.`,
    )
  }

  function togglePublish(document: DocumentRecord) {
    dataStore.updateDocument(document.id, { publie: !document.publie })
    dataStore.addJournal({
      type: 'document',
      action: document.publie ? 'Dépublication d’un document' : 'Publication d’un document',
      cible: document.titre,
      acteurId: user?.id,
      acteurNom: user ? `${user.prenom} ${user.nom}` : 'Administrateur',
      statut: 'succes',
    })
  }

  function removeDocument(document: DocumentRecord) {
    if (!window.confirm(`Supprimer définitivement « ${document.titre} » ?`)) {
      return
    }

    dataStore.deleteDocument(document.id)
    dataStore.addJournal({
      type: 'document',
      action: 'Suppression d’un document',
      cible: document.titre,
      acteurId: user?.id,
      acteurNom: user ? `${user.prenom} ${user.nom}` : 'Administrateur',
      statut: 'succes',
    })
  }

  function toggleRole(role: Role) {
    setDraft((current) => {
      const hasRole = current.visibilite.includes(role)
      return {
        ...current,
        visibilite: hasRole
          ? current.visibilite.filter((item) => item !== role)
          : [...current.visibilite, role],
      }
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow={isAdmin ? 'Ressources' : 'Intranet'}
        title={isAdmin ? 'Documents' : 'Mes documents'}
        description={
          isAdmin
            ? 'Ajoutez, publiez et contrôlez la visibilité des documents pédagogiques et administratifs.'
            : 'Retrouvez les documents mis à disposition pour votre profil. Ils sont mis à jour par l’équipe CEFISI.'
        }
        actions={
          isAdmin ? (
            <Button size="sm" onClick={openCreate}>
              <Plus className="size-4" aria-hidden="true" />
              Nouveau document
            </Button>
          ) : (
            <Badge variant="outline">
              <FolderOpen className="size-3" aria-hidden="true" />
              {documents.length} documents accessibles
            </Badge>
          )
        }
      />

      {notice ? (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="shrink-0 font-bold text-amber-700 hover:text-amber-900"
          >
            Fermer
          </button>
        </div>
      ) : null}

      {!isAdmin ? (
        <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm leading-6 text-sky-900">
          <strong className="font-bold">Votre espace documentaire</strong> regroupe les ressources
          autorisées pour le rôle « {user ? roleLabels[user.role] : '—'} ». Contactez
          l’administration si un document vous manque.
        </div>
      ) : null}

      <Panel>
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher un document…"
              className="h-11 w-full rounded-xl border border-brand-line bg-slate-50 pr-3 pl-10 text-sm text-ink transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:outline-none"
              aria-label="Rechercher un document"
            />
          </div>
          <select
            value={category}
            onChange={(event) =>
              setCategory(event.target.value === 'toutes' ? 'toutes' : (event.target.value as DocumentCategory))
            }
            className="h-11 rounded-xl border border-brand-line bg-slate-50 px-3 text-sm font-medium text-ink focus:border-sky-400 focus:bg-white focus:outline-none"
            aria-label="Filtrer par catégorie"
          >
            <option value="toutes">Toutes les catégories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {documentCategoryLabels[item]}
              </option>
            ))}
          </select>
        </div>

        {documents.length === 0 ? (
          <EmptyState
            icon={<FolderOpen className="size-6" aria-hidden="true" />}
            title="Aucun document"
            description="Aucun document ne correspond à cette recherche ou à cette catégorie."
            action={
              isAdmin ? (
                <Button size="sm" onClick={openCreate}>
                  <Plus className="size-4" aria-hidden="true" />
                  Ajouter un document
                </Button>
              ) : undefined
            }
          />
        ) : isAdmin ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-brand-line text-[10px] font-bold tracking-[0.1em] text-slate-400 uppercase">
                  <th className="py-2.5 pr-3 font-bold">Document</th>
                  <th className="px-3 py-2.5 font-bold">Catégorie</th>
                  <th className="px-3 py-2.5 font-bold">Visibilité</th>
                  <th className="px-3 py-2.5 font-bold">Téléchargements</th>
                  <th className="px-3 py-2.5 font-bold">Publié</th>
                  <th className="py-2.5 pl-3 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-line/70">
                {documents.map((document) => (
                  <tr key={document.id} className="align-top">
                    <td className="py-3 pr-3">
                      <div className="flex gap-3">
                        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                          {document.type === 'xlsx' ? (
                            <FileSpreadsheet className="size-4" aria-hidden="true" />
                          ) : document.type === 'lien' ? (
                            <Link2 className="size-4" aria-hidden="true" />
                          ) : document.type === 'pptx' ? (
                            <Film className="size-4" aria-hidden="true" />
                          ) : (
                            <FileText className="size-4" aria-hidden="true" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="font-bold text-ink">{document.titre}</p>
                          <p className="text-[11px] text-brand-muted">
                            {document.fichier} · {document.taille} ·{' '}
                            {fileTypeLabels[document.type]}
                          </p>
                          <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
                            {document.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${categoryTone[document.categorie]}`}
                      >
                        {documentCategoryLabels[document.categorie]}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1">
                        {document.visibilite.map((role) => (
                          <span
                            key={role}
                            className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold text-slate-600"
                          >
                            {roleLabels[role]}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-xs font-semibold text-brand-muted">
                      {document.telechargements}
                    </td>
                    <td className="px-3 py-3">
                      <Toggle
                        checked={document.publie}
                        onChange={() => togglePublish(document)}
                        label={`${document.publie ? 'Dépublier' : 'Publier'} ${document.titre}`}
                      />
                    </td>
                    <td className="py-3 pl-3">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => handleDownload(document)}
                          className="inline-flex size-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-sky-50 hover:text-sky-700"
                          aria-label={`Télécharger ${document.titre}`}
                        >
                          <Download className="size-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(document)}
                          className="inline-flex size-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-ink"
                          aria-label={`Modifier ${document.titre}`}
                        >
                          <Pencil className="size-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeDocument(document)}
                          className="inline-flex size-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                          aria-label={`Supprimer ${document.titre}`}
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {documents.map((document) => (
              <article
                key={document.id}
                className="flex flex-col gap-3 rounded-2xl border border-brand-line/80 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-50 to-teal-50 text-sky-700">
                    <FileText className="size-5" aria-hidden="true" />
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${categoryTone[document.categorie]}`}
                  >
                    {documentCategoryLabels[document.categorie]}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-ink">{document.titre}</h3>
                  <p className="mt-1 text-xs leading-5 text-brand-muted">{document.description}</p>
                </div>
                <p className="text-[11px] text-slate-400">
                  {fileTypeLabels[document.type]} · {document.taille} · mis à jour le{' '}
                  {formatDate(document.majLe)}
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  fullWidth
                  className="mt-auto"
                  onClick={() => handleDownload(document)}
                >
                  <Download className="size-4" aria-hidden="true" />
                  Télécharger
                </Button>
              </article>
            ))}
          </div>
        )}
      </Panel>

      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editing ? 'Modifier le document' : 'Nouveau document'}
        description="Le document sera immédiatement disponible pour les rôles sélectionnés s’il est publié."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleSubmit}>
              {editing ? 'Enregistrer' : 'Ajouter le document'}
            </Button>
          </>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Titre" htmlFor="doc-title" className="sm:col-span-2">
            <input
              id="doc-title"
              value={draft.titre}
              onChange={(event) => setDraft({ ...draft, titre: event.target.value })}
              className={fieldClassName}
              placeholder="Livret d’accueil 2026-2027"
            />
          </Field>

          <Field label="Description" htmlFor="doc-description" className="sm:col-span-2">
            <textarea
              id="doc-description"
              value={draft.description}
              onChange={(event) => setDraft({ ...draft, description: event.target.value })}
              className={textareaClassName}
              placeholder="À quoi sert ce document ?"
            />
          </Field>

          <Field label="Catégorie" htmlFor="doc-category">
            <select
              id="doc-category"
              value={draft.categorie}
              onChange={(event) =>
                setDraft({ ...draft, categorie: event.target.value as DocumentCategory })
              }
              className={fieldClassName}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {documentCategoryLabels[item]}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Type de fichier" htmlFor="doc-type">
            <select
              id="doc-type"
              value={draft.type}
              onChange={(event) =>
                setDraft({ ...draft, type: event.target.value as DocumentFileType })
              }
              className={fieldClassName}
            >
              {(Object.keys(fileTypeLabels) as DocumentFileType[]).map((item) => (
                <option key={item} value={item}>
                  {fileTypeLabels[item]}
                </option>
              ))}
            </select>
          </Field>

          <div className="flex flex-col gap-2 sm:col-span-2">
            <span className="text-xs font-bold tracking-wide text-slate-600 uppercase">
              Fichier
            </span>
            <div className="flex flex-col gap-2 rounded-xl border border-dashed border-brand-line bg-slate-50 p-3 sm:flex-row sm:items-center">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-white text-sky-600 shadow-sm">
                <Upload className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-ink">
                  {draft.fichier || 'Aucun fichier sélectionné'}
                </p>
                <p className="text-[11px] text-brand-muted">
                  {draft.taille || 'PDF, Word, Excel ou PowerPoint · 1,2 Mo max en démo'}
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                onChange={handleFile}
                className="hidden"
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                Parcourir
              </Button>
            </div>
            <Field label="Ou URL du fichier" htmlFor="doc-url">
              <input
                id="doc-url"
                value={draft.url.startsWith('data:') ? '' : draft.url}
                onChange={(event) => setDraft({ ...draft, url: event.target.value })}
                className={fieldClassName}
                placeholder="https://…"
              />
            </Field>
          </div>

          <div className="flex flex-col gap-2 sm:col-span-2">
            <span className="text-xs font-bold tracking-wide text-slate-600 uppercase">
              Visible par
            </span>
            <div className="grid gap-2 sm:grid-cols-2">
              {roles.map((role) => (
                <label
                  key={role}
                  className="flex items-center gap-2 rounded-xl border border-brand-line bg-white px-3 py-2.5 text-xs font-medium text-ink"
                >
                  <input
                    type="checkbox"
                    checked={draft.visibilite.includes(role)}
                    onChange={() => toggleRole(role)}
                    className="size-4 accent-sky-600"
                  />
                  {roleLabels[role]}
                </label>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-brand-line bg-white px-3 py-2.5 sm:col-span-2">
            <div>
              <p className="text-xs font-bold text-ink">Publier immédiatement</p>
              <p className="text-[11px] text-brand-muted">
                Un document non publié reste invisible dans l’intranet.
              </p>
            </div>
            <Toggle
              checked={draft.publie}
              onChange={(next) => setDraft({ ...draft, publie: next })}
              label="Publier le document"
            />
          </div>
        </div>
      </Modal>
    </div>
  )
}
