import { useEffect, useMemo, useRef, useState } from 'react'
import { Download, FilePlus2, FileText, FolderPlus, Pencil, Search, Trash2 } from 'lucide-react'
import {
  AdminPageHeader,
  EmptyState,
  Field,
  Modal,
  Panel,
  Toggle,
  fieldClassName,
  selectClassName,
  textareaClassName,
} from '@/components/admin/AdminUI'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth/AuthProvider'
import {
  ALLOWED_DOCUMENT_EXTENSIONS,
  categoryLabel,
  categoryOptions,
  documentsApi,
  emptyDocumentForm,
  fileProblem,
  formatFileSize,
  toDocumentForm,
  visibilityRoles,
  type ApiDocument,
  type ApiFolder,
  type DocCategory,
  type DocumentForm,
} from '@/lib/documents'
import { formatDate } from '@/lib/format'
import type { ApiTraining } from '@/lib/trainings'
import { useMutation } from '@/lib/useMutation'

const MAX_MB = 20

export function DocumentsAdminPage({ variant = 'admin' }: { variant?: 'admin' | 'intranet' }) {
  const { user } = useAuth()
  const myId = Number(user?.id)
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin'
  const canUpload = isAdmin || user?.role === 'enseignant'
  const fileInput = useRef<HTMLInputElement | null>(null)

  const [documents, setDocuments] = useState<ApiDocument[] | null>(null)
  const [folders, setFolders] = useState<ApiFolder[]>([])
  const [trainings, setTrainings] = useState<ApiTraining[]>([])
  const [error, setError] = useState(false)
  const [reload, setReload] = useState(0)
  const [notice, setNotice] = useState('')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'ALL' | DocCategory>('ALL')
  const [editing, setEditing] = useState<ApiDocument | null>(null)
  const [form, setForm] = useState<DocumentForm | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState('')
  const [toDelete, setToDelete] = useState<ApiDocument | null>(null)
  const [folderForm, setFolderForm] = useState<{ name: string; trainingId: string } | null>(null)

  useEffect(() => {
    let cancelled = false
    Promise.all([documentsApi.list(), documentsApi.folders()]).then(
      ([docs, fl]) => { if (!cancelled) { setDocuments(docs); setFolders(fl); setError(false) } },
      () => { if (!cancelled) setError(true) },
    )
    return () => { cancelled = true }
  }, [reload])

  useEffect(() => {
    if (canUpload) api.get<ApiTraining[]>('/trainings').then(setTrainings, () => setTrainings([]))
  }, [canUpload])

  const save = useMutation(async () => {
    if (!form || form.folderId === null) return null
    return editing ? documentsApi.update(editing.id, form) : documentsApi.upload(form, file as File)
  })
  const remove = useMutation((d: ApiDocument) => documentsApi.remove(d.id))
  const download = useMutation((d: ApiDocument) => documentsApi.download(d))
  const addFolder = useMutation(() => documentsApi.createFolder(folderForm?.name.trim() ?? '', Number(folderForm?.trainingId)))

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return (documents ?? []).filter(
      (d) =>
        (category === 'ALL' || d.category === category) &&
        (needle === '' || `${d.title} ${d.fileName} ${d.folderName}`.toLowerCase().includes(needle)),
    )
  }, [documents, query, category])

  const canManage = (d: ApiDocument) => isAdmin || (user?.role === 'enseignant' && d.authorId === myId)
  const close = () => { setForm(null); setEditing(null); setFile(null); setFileError(''); save.clearError() }
  const set = <K extends keyof DocumentForm>(key: K, value: DocumentForm[K]) => setForm((c) => (c ? { ...c, [key]: value } : c))
  const toggleRole = (role: string) =>
    setForm((c) => (c ? { ...c, visibility: c.visibility.includes(role) ? c.visibility.filter((r) => r !== role) : [...c.visibility, role] } : c))

  const valid = form !== null && form.title.trim() !== '' && form.folderId !== null && (editing !== null || file !== null)

  const pickFile = (picked: File | null) => {
    setFile(picked)
    const problem = picked ? fileProblem(picked, ALLOWED_DOCUMENT_EXTENSIONS, MAX_MB) : null
    setFileError(problem ?? '')
    if (picked && !problem && form && form.title.trim() === '') set('title', picked.name.replace(/\.[^.]+$/, ''))
  }

  const submit = async () => {
    if (!valid || fileError) return
    if (await save.run()) {
      const created = editing === null
      close()
      setNotice(created ? 'Document ajouté.' : 'Document enregistré.')
      setReload((n) => n + 1)
    }
  }

  const confirmDelete = async () => {
    if (toDelete && (await remove.run(toDelete)) !== null) {
      setToDelete(null)
      setNotice('Document supprimé.')
      setReload((n) => n + 1)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title={variant === 'admin' ? 'Documents' : 'Mes documents'}
        description="Les documents de cours, classés par dossier. Le téléchargement est réservé aux personnes autorisées."
        actions={
          canUpload ? (
            <div className="flex gap-2">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFolderForm({ name: '', trainingId: '' })}>
                <FolderPlus className="size-4" aria-hidden="true" />Nouveau dossier
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => { setEditing(null); setForm({ ...emptyDocumentForm, folderId: folders[0]?.id ?? null }) }}>
                <FilePlus2 className="size-4" aria-hidden="true" />Ajouter un document
              </button>
            </div>
          ) : undefined
        }
      />

      {notice ? <p role="status" className="alert alert-info alert-soft py-2 text-sm">{notice}</p> : null}
      {download.error || remove.error ? <p role="alert" className="alert alert-error alert-soft py-2 text-sm">{download.error ?? remove.error}</p> : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <select className={`${selectClassName} sm:max-w-52`} aria-label="Filtrer par catégorie" value={category} onChange={(e) => setCategory(e.target.value as 'ALL' | DocCategory)}>
          <option value="ALL">Toutes les catégories</option>
          {categoryOptions.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
        <label className="input w-full sm:ml-auto sm:max-w-xs">
          <Search className="size-4 opacity-60" aria-hidden="true" />
          <input type="search" placeholder="Titre, fichier, dossier" aria-label="Rechercher un document" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>

      <Panel>
        {error ? (
          <div role="alert" className="alert alert-error alert-soft">
            <span>Impossible de charger les documents.</span>
            <button type="button" className="btn btn-sm" onClick={() => setReload((n) => n + 1)}>Réessayer</button>
          </div>
        ) : documents === null ? (
          <div className="flex flex-col gap-2" aria-busy="true" aria-label="Chargement des documents">
            {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-14" />)}
          </div>
        ) : visible.length === 0 ? (
          <EmptyState
            icon={<FileText className="size-6" aria-hidden="true" />}
            title={documents.length === 0 ? 'Aucun document pour le moment' : 'Aucun document ne correspond'}
            description={documents.length === 0 ? (canUpload ? 'Ajoutez un premier document à un dossier.' : 'Les documents de vos formations apparaîtront ici.') : 'Changez la catégorie ou la recherche.'}
          />
        ) : (
          <ul className="flex flex-col divide-y divide-base-300">
            {visible.map((d) => (
              <li key={d.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{d.title}</p>
                  <p className="truncate text-xs opacity-70">
                    {d.folderName} · {d.fileName} · {formatFileSize(d.fileSize)} · {formatDate(d.uploadedAt)}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    <span className="badge badge-soft badge-sm">{categoryLabel(d.category)}</span>
                    <span className="badge badge-outline badge-sm uppercase">{d.type}</span>
                    {!d.published ? <span className="badge badge-warning badge-sm">Brouillon</span> : null}
                    {canManage(d) ? <span className="badge badge-ghost badge-sm">{d.downloadCount} téléchargements</span> : null}
                  </div>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button type="button" className="btn btn-ghost btn-sm" disabled={download.saving} onClick={() => download.run(d)}>
                    <Download className="size-4" aria-hidden="true" />Télécharger
                  </button>
                  {canManage(d) ? (
                    <>
                      <button type="button" className="btn btn-ghost btn-square btn-sm" aria-label={`Modifier ${d.title}`} onClick={() => { setEditing(d); setForm(toDocumentForm(d)) }}>
                        <Pencil className="size-4" aria-hidden="true" />
                      </button>
                      <button type="button" className="btn btn-ghost btn-square btn-sm text-error" aria-label={`Supprimer ${d.title}`} onClick={() => setToDelete(d)}>
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Modal
        open={form !== null}
        title={editing ? 'Modifier le document' : 'Ajouter un document'}
        description={editing ? 'Le fichier ne se remplace pas : supprimez-le et ajoutez-en un nouveau.' : `PDF, Word, Excel ou PowerPoint, ${MAX_MB} Mo maximum.`}
        onClose={close}
        footer={
          <>
            {save.error ? <p role="alert" className="mr-auto text-sm text-error">{save.error}</p> : null}
            <button type="button" className="btn btn-ghost" onClick={close}>Annuler</button>
            <button type="button" className="btn btn-primary" onClick={submit} disabled={save.saving || !valid || fileError !== ''}>
              {save.saving ? <><span className="loading loading-spinner loading-sm" aria-hidden="true" /> Envoi en cours</> : 'Enregistrer'}
            </button>
          </>
        }
      >
        {form ? (
          <div className="grid gap-x-4 sm:grid-cols-2">
            {!editing ? (
              <Field label="Fichier *" htmlFor="d-file" className="sm:col-span-2" hint={fileError || (file ? `${file.name}, ${formatFileSize(file.size)}` : undefined)}>
                <input id="d-file" ref={fileInput} type="file" className="file-input w-full" accept=".pdf,.docx,.xlsx,.pptx" onChange={(e) => pickFile(e.target.files?.[0] ?? null)} />
              </Field>
            ) : null}
            <Field label="Titre *" htmlFor="d-title" className="sm:col-span-2"><input id="d-title" className={fieldClassName} maxLength={150} value={form.title} onChange={(e) => set('title', e.target.value)} /></Field>
            <Field label="Catégorie *" htmlFor="d-cat">
              <select id="d-cat" className={selectClassName} value={form.category} onChange={(e) => set('category', e.target.value as DocCategory)}>
                {categoryOptions.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </Field>
            <Field label="Dossier *" htmlFor="d-folder" hint={folders.length === 0 ? 'Créez d’abord un dossier.' : undefined}>
              <select id="d-folder" className={selectClassName} value={form.folderId ?? ''} onChange={(e) => set('folderId', e.target.value ? Number(e.target.value) : null)}>
                <option value="">Choisir un dossier</option>
                {folders.map((f) => <option key={f.id} value={f.id}>{f.trainingTitle}, {f.name}</option>)}
              </select>
            </Field>
            <Field label="Description" htmlFor="d-desc" className="sm:col-span-2"><textarea id="d-desc" className={textareaClassName} rows={3} maxLength={2000} value={form.description} onChange={(e) => set('description', e.target.value)} /></Field>
            <fieldset className="fieldset sm:col-span-2">
              <legend className="fieldset-legend">Visible par</legend>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                {visibilityRoles.map((r) => (
                  <label key={r.value} className="label cursor-pointer whitespace-normal gap-2 text-base-content">
                    <input type="checkbox" className="checkbox checkbox-sm" checked={form.visibility.includes(r.value)} onChange={() => toggleRole(r.value)} />
                    {r.label}
                  </label>
                ))}
              </div>
              <p className="label">Un étudiant ne voit le document que s’il est inscrit à la formation du dossier.</p>
            </fieldset>
            <label className="label cursor-pointer whitespace-normal justify-start gap-3 text-base-content sm:col-span-2">
              <Toggle checked={form.published} label="Publié" onChange={(v) => set('published', v)} /> Publié (sinon brouillon visible de vous et des administrateurs)
            </label>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={toDelete !== null}
        title="Supprimer ce document ?"
        description={toDelete ? `« ${toDelete.title} » et son fichier seront supprimés définitivement.` : undefined}
        onClose={() => { setToDelete(null); remove.clearError() }}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setToDelete(null)}>Annuler</button>
            <button type="button" className="btn btn-error" disabled={remove.saving} onClick={confirmDelete}>
              {remove.saving ? <><span className="loading loading-spinner loading-sm" aria-hidden="true" /> Suppression en cours</> : 'Supprimer'}
            </button>
          </>
        }
      >
        <></>
      </Modal>

      <Modal
        open={folderForm !== null}
        title="Nouveau dossier"
        description="Un dossier appartient à une formation : seuls ses étudiants inscrits verront ses documents."
        onClose={() => { setFolderForm(null); addFolder.clearError() }}
        footer={
          <>
            {addFolder.error ? <p role="alert" className="mr-auto text-sm text-error">{addFolder.error}</p> : null}
            <button type="button" className="btn btn-ghost" onClick={() => setFolderForm(null)}>Annuler</button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={addFolder.saving || !folderForm || folderForm.name.trim() === '' || folderForm.trainingId === ''}
              onClick={async () => { if (await addFolder.run()) { setFolderForm(null); setNotice('Dossier créé.'); setReload((n) => n + 1) } }}
            >
              {addFolder.saving ? <><span className="loading loading-spinner loading-sm" aria-hidden="true" /> Création en cours</> : 'Créer'}
            </button>
          </>
        }
      >
        {folderForm ? (
          <div className="grid gap-x-4">
            <Field label="Nom *" htmlFor="f-name"><input id="f-name" className={fieldClassName} maxLength={150} value={folderForm.name} onChange={(e) => setFolderForm({ ...folderForm, name: e.target.value })} /></Field>
            <Field label="Formation *" htmlFor="f-training">
              <select id="f-training" className={selectClassName} value={folderForm.trainingId} onChange={(e) => setFolderForm({ ...folderForm, trainingId: e.target.value })}>
                <option value="">Choisir une formation</option>
                {trainings.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
              </select>
            </Field>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
