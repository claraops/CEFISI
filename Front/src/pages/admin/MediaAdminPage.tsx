import { useEffect, useState } from 'react'
import { Download, FileText, ImagePlus, Images, Pencil, Trash2 } from 'lucide-react'
import {
  AdminPageHeader,
  EmptyState,
  Field,
  Modal,
  Panel,
  fieldClassName,
} from '@/components/admin/AdminUI'
import { env } from '@/config/env'
import {
  ALLOWED_MEDIA_EXTENSIONS,
  fileProblem,
  formatFileSize,
  mediaApi,
  type ApiMedia,
  type MediaForm,
} from '@/lib/documents'
import { formatDate } from '@/lib/format'
import { useMutation } from '@/lib/useMutation'

const MAX_MB = 5

export function MediaAdminPage() {
  const [items, setItems] = useState<ApiMedia[] | null>(null)
  const [error, setError] = useState(false)
  const [reload, setReload] = useState(0)
  const [notice, setNotice] = useState('')
  const [editing, setEditing] = useState<ApiMedia | null>(null)
  const [form, setForm] = useState<MediaForm | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState('')
  const [toDelete, setToDelete] = useState<ApiMedia | null>(null)

  useEffect(() => {
    let cancelled = false
    mediaApi.list().then(
      (list) => { if (!cancelled) { setItems(list); setError(false) } },
      () => { if (!cancelled) setError(true) },
    )
    return () => { cancelled = true }
  }, [reload])

  const save = useMutation(async () => {
    if (!form) return null
    return editing ? mediaApi.update(editing.id, form) : mediaApi.upload(form, file as File)
  })
  const remove = useMutation((m: ApiMedia) => mediaApi.remove(m.id))
  const download = useMutation((m: ApiMedia) => mediaApi.download(m))

  const close = () => { setForm(null); setEditing(null); setFile(null); setFileError(''); save.clearError() }
  const valid = form !== null && form.name.trim() !== '' && form.category.trim() !== '' && (editing !== null || file !== null)

  const pickFile = (picked: File | null) => {
    setFile(picked)
    setFileError(picked ? (fileProblem(picked, ALLOWED_MEDIA_EXTENSIONS, MAX_MB) ?? '') : '')
    if (picked && form && form.name.trim() === '') setForm({ ...form, name: picked.name.replace(/\.[^.]+$/, '') })
  }

  const submit = async () => {
    if (!valid || fileError) return
    if (await save.run()) {
      const created = editing === null
      close()
      setNotice(created ? 'Image ajoutée.' : 'Image enregistrée.')
      setReload((n) => n + 1)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Médias"
        description="La bibliothèque d’images et de plaquettes PDF du site. Les SVG sont refusés par sécurité."
        actions={
          <button type="button" className="btn btn-primary btn-sm" onClick={() => { setEditing(null); setForm({ name: '', category: 'General', publicAccess: false }) }}>
            <ImagePlus className="size-4" aria-hidden="true" />Ajouter un média
          </button>
        }
      />

      {notice ? <p role="status" className="alert alert-info alert-soft py-2 text-sm">{notice}</p> : null}
      {download.error || remove.error ? <p role="alert" className="alert alert-error alert-soft py-2 text-sm">{download.error ?? remove.error}</p> : null}

      <Panel>
        {error ? (
          <div role="alert" className="alert alert-error alert-soft">
            <span>Impossible de charger les médias.</span>
            <button type="button" className="btn btn-sm" onClick={() => setReload((n) => n + 1)}>Réessayer</button>
          </div>
        ) : items === null ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4" aria-busy="true" aria-label="Chargement des médias">
            {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton aspect-video" />)}
          </div>
        ) : items.length === 0 ? (
          <EmptyState icon={<Images className="size-6" aria-hidden="true" />} title="Aucune image pour le moment" description="Ajoutez une première image à la bibliothèque." />
        ) : (
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((m) => (
              <li key={m.id} className="card card-border card-sm bg-base-100">
                <figure className="aspect-video bg-base-200">
                  {m.type === 'pdf' ? (
                    <div className="flex size-full items-center justify-center text-base-content/50"><FileText className="size-10" aria-hidden="true" /></div>
                  ) : (
                    <img src={`${env.apiBaseUrl}/admin/media/${m.id}/file`} alt={m.name} loading="lazy" className="size-full object-cover" />
                  )}
                </figure>
                <div className="card-body gap-1">
                  <h2 className="card-title truncate text-sm">{m.name}</h2>
                  <p className="text-xs opacity-70">{m.category} · {m.type.toUpperCase()} · {formatFileSize(m.fileSize)} · {formatDate(m.createdAt)}</p>
                  <div><span className={['badge badge-sm', m.publicAccess ? 'badge-success badge-soft' : 'badge-ghost'].join(' ')}>{m.publicAccess ? 'Public' : 'Privé'}</span></div>
                  <div className="card-actions justify-end">
                    <button type="button" className="btn btn-ghost btn-square btn-sm" aria-label={`Télécharger ${m.name}`} disabled={download.saving} onClick={() => download.run(m)}><Download className="size-4" aria-hidden="true" /></button>
                    <button type="button" className="btn btn-ghost btn-square btn-sm" aria-label={`Renommer ${m.name}`} onClick={() => { setEditing(m); setForm({ name: m.name, category: m.category, publicAccess: m.publicAccess }) }}><Pencil className="size-4" aria-hidden="true" /></button>
                    <button type="button" className="btn btn-ghost btn-square btn-sm text-error" aria-label={`Supprimer ${m.name}`} onClick={() => setToDelete(m)}><Trash2 className="size-4" aria-hidden="true" /></button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Modal
        open={form !== null}
        title={editing ? 'Modifier le média' : 'Ajouter un média'}
        description={editing ? undefined : `Image (PNG, JPEG, WebP) ou plaquette PDF, ${MAX_MB} Mo maximum.`}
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
              <Field label="Image *" htmlFor="m-file" className="sm:col-span-2" hint={fileError || (file ? `${file.name}, ${formatFileSize(file.size)}` : undefined)}>
                <input id="m-file" type="file" className="file-input w-full" accept=".png,.jpg,.jpeg,.webp,.pdf" onChange={(e) => pickFile(e.target.files?.[0] ?? null)} />
              </Field>
            ) : null}
            <Field label="Nom *" htmlFor="m-name"><input id="m-name" className={fieldClassName} maxLength={150} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="Catégorie *" htmlFor="m-cat"><input id="m-cat" className={fieldClassName} maxLength={50} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></Field>
            <label className="label cursor-pointer whitespace-normal justify-start gap-3 text-base-content sm:col-span-2">
              <input type="checkbox" className="toggle toggle-primary" checked={form.publicAccess} onChange={(e) => setForm({ ...form, publicAccess: e.target.checked })} />
              Public : accessible sans connexion, pour la plaquette d’une formation ou le portrait d’un membre
            </label>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={toDelete !== null}
        title="Supprimer cette image ?"
        description={toDelete ? `« ${toDelete.name} » sera supprimée définitivement.` : undefined}
        onClose={() => { setToDelete(null); remove.clearError() }}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setToDelete(null)}>Annuler</button>
            <button type="button" className="btn btn-error" disabled={remove.saving} onClick={async () => { if (toDelete && (await remove.run(toDelete)) !== null) { setToDelete(null); setNotice('Image supprimée.'); setReload((n) => n + 1) } }}>
              {remove.saving ? <><span className="loading loading-spinner loading-sm" aria-hidden="true" /> Suppression en cours</> : 'Supprimer'}
            </button>
          </>
        }
      >
        <></>
      </Modal>
    </div>
  )
}
