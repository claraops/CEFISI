import { useState } from 'react'
import { Eye, FileText, Pencil, Plus, Trash2 } from 'lucide-react'
import {
  EmptyState,
  Field,
  Modal,
  Panel,
  Toggle,
  fieldClassName,
  textareaClassName,
} from '@/components/admin/AdminUI'
import { AsyncBoundary } from '@/components/ui/AsyncBoundary'
import { PageContent } from '@/components/ui/PageContent'
import {
  emptyPageForm,
  pagePath,
  pagesAdmin,
  slugify,
  toPageForm,
  type ApiPage,
  type PageForm,
} from '@/lib/pages'
import { useAsync } from '@/lib/useAsync'
import { useMutation } from '@/lib/useMutation'

function Skeleton() {
  return (
    <div className="flex flex-col gap-2" aria-busy="true" aria-label="Chargement des pages">
      {[0, 1, 2].map((i) => (
        <div key={i} className="skeleton h-14" />
      ))}
    </div>
  )
}

const formatDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'

export function PagesAdmin() {
  const state = useAsync(pagesAdmin.list)
  const [editing, setEditing] = useState<ApiPage | null>(null)
  const [form, setForm] = useState<PageForm | null>(null)
  const [preview, setPreview] = useState(false)
  const [slugTouched, setSlugTouched] = useState(false)
  const [toDelete, setToDelete] = useState<ApiPage | null>(null)
  const [notice, setNotice] = useState('')

  const save = useMutation(async () => {
    if (!form) return null
    return editing ? pagesAdmin.update(editing.id, form) : pagesAdmin.create(form)
  })
  const remove = useMutation((p: ApiPage) => pagesAdmin.remove(p.id))
  const toggle = useMutation((p: ApiPage) => pagesAdmin.update(p.id, { ...toPageForm(p), published: !p.published }))

  const refresh = (message: string) => {
    setNotice(message)
    state.retry()
  }

  const openForm = (page: ApiPage | null) => {
    setEditing(page)
    setForm(page ? toPageForm(page) : { ...emptyPageForm })
    setPreview(false)
    setSlugTouched(false)
  }
  const closeForm = () => {
    setForm(null)
    save.clearError()
  }

  const set = <K extends keyof PageForm>(key: K, value: PageForm[K]) =>
    setForm((c) => (c ? { ...c, [key]: value } : c))

  const valid = !!form && !!form.title.trim() && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(form.slug)

  const submit = async () => {
    if (!valid) return
    if (await save.run()) {
      closeForm()
      refresh(editing ? 'Page enregistrée.' : 'Page créée.')
    }
  }

  return (
    <Panel
      actions={
        <button type="button" className="btn btn-primary btn-sm" onClick={() => openForm(null)}>
          <Plus className="size-4" aria-hidden="true" />
          Nouvelle page
        </button>
      }
    >
      {notice ? <p role="status" className="alert alert-info alert-soft mb-3 py-2 text-sm">{notice}</p> : null}
      {toggle.error ? <p role="alert" className="alert alert-error alert-soft mb-3 py-2 text-sm">{toggle.error}</p> : null}
      <AsyncBoundary
        state={state}
        skeleton={<Skeleton />}
        errorMessage="Impossible de charger les pages."
        isEmpty={(list) => list.length === 0}
        empty={
          <EmptyState
            icon={<FileText className="size-6" aria-hidden="true" />}
            title="Aucune page"
            description="Créez une page pour publier un contenu éditorial sur le site."
            action={<button type="button" className="btn btn-primary" onClick={() => openForm(null)}>Nouvelle page</button>}
          />
        }
      >
        {(list) => (
          <ul className="menu w-full gap-1 p-0">
            {list.map((page) => (
              <li key={page.id} className="rounded border border-base-300">
                <div className="flex flex-wrap items-center gap-2 !bg-transparent">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{page.title}</p>
                    <p className="truncate text-xs text-base-content/60">
                      {pagePath(page.slug)} · modifiée le {formatDate(page.updatedAt)}
                    </p>
                  </div>
                  {page.system ? <span className="badge badge-soft badge-sm">Page légale</span> : null}
                  <span className={`badge badge-sm ${page.published ? 'badge-success badge-soft' : 'badge-warning badge-soft'}`}>
                    {page.published ? 'Publiée' : 'Brouillon'}
                  </span>
                  <Toggle
                    checked={page.published}
                    label={`${page.published ? 'Dépublier' : 'Publier'} ${page.title}`}
                    onChange={async () => { if (await toggle.run(page)) refresh(page.published ? 'Page dépubliée.' : 'Page publiée.') }}
                  />
                  <button type="button" className="btn btn-ghost btn-square btn-sm" aria-label={`Modifier ${page.title}`} onClick={() => openForm(page)}>
                    <Pencil className="size-4" aria-hidden="true" />
                  </button>
                  {page.system ? null : (
                    <button type="button" className="btn btn-ghost btn-square btn-sm text-error" aria-label={`Supprimer ${page.title}`} onClick={() => setToDelete(page)}>
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </AsyncBoundary>

      <Modal
        open={form !== null}
        size="lg"
        title={editing ? 'Modifier la page' : 'Nouvelle page'}
        description="Titres avec « ## », puces avec « - », paragraphes séparés par une ligne vide. Le HTML n’est pas accepté."
        onClose={closeForm}
        footer={
          <>
            {save.error ? <p role="alert" className="mr-auto text-sm text-error">{save.error}</p> : null}
            <button type="button" className="btn btn-ghost" onClick={closeForm}>Annuler</button>
            <button type="button" className="btn btn-primary" onClick={submit} disabled={save.saving || !valid}>
              {save.saving ? <><span className="loading loading-spinner loading-sm" aria-hidden="true" /> Enregistrement en cours</> : 'Enregistrer'}
            </button>
          </>
        }
      >
        {form ? (
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Field label="Titre *" htmlFor="p-title">
              <input
                id="p-title"
                className={fieldClassName}
                maxLength={150}
                value={form.title}
                onChange={(e) => {
                  set('title', e.target.value)
                  if (!editing && !slugTouched) set('slug', slugify(e.target.value))
                }}
              />
            </Field>
            <Field label="Adresse *" htmlFor="p-slug" hint={editing ? 'L’adresse ne change plus après la création.' : 'Minuscules, chiffres et tirets.'}>
              <input
                id="p-slug"
                className={fieldClassName}
                maxLength={150}
                disabled={!!editing}
                value={form.slug}
                onChange={(e) => { setSlugTouched(true); set('slug', e.target.value) }}
              />
            </Field>
            <div className="sm:col-span-2">
              <div role="tablist" className="tabs tabs-border mb-2">
                <button type="button" role="tab" className={`tab ${preview ? '' : 'tab-active'}`} onClick={() => setPreview(false)}>
                  <Pencil className="mr-1 size-4" aria-hidden="true" />Contenu
                </button>
                <button type="button" role="tab" className={`tab ${preview ? 'tab-active' : ''}`} onClick={() => setPreview(true)}>
                  <Eye className="mr-1 size-4" aria-hidden="true" />Aperçu
                </button>
              </div>
              {preview ? (
                <div className="min-h-40 rounded border border-base-300 p-4">
                  {form.content.trim() ? <PageContent content={form.content} /> : <p className="text-sm text-base-content/60">Rien à afficher pour le moment.</p>}
                </div>
              ) : (
                <textarea id="p-content" aria-label="Contenu de la page" className={`${textareaClassName} min-h-60 w-full`} maxLength={20000} value={form.content} onChange={(e) => set('content', e.target.value)} />
              )}
            </div>
            <label className="label cursor-pointer justify-start gap-3 whitespace-normal text-base-content sm:col-span-2">
              <Toggle checked={form.published} label="Publiée" onChange={(v) => set('published', v)} /> Publiée sur le site
            </label>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={toDelete !== null}
        title="Supprimer la page"
        description="La page disparaît du site. L’action est tracée dans l’historique et ne peut pas être annulée."
        onClose={() => { setToDelete(null); remove.clearError() }}
        footer={
          <>
            {remove.error ? <p role="alert" className="mr-auto text-sm text-error">{remove.error}</p> : null}
            <button type="button" className="btn btn-ghost" onClick={() => { setToDelete(null); remove.clearError() }}>Annuler</button>
            <button type="button" className="btn btn-error" disabled={remove.saving} onClick={async () => { if (toDelete && (await remove.run(toDelete)) !== null) { setToDelete(null); refresh('Page supprimée.') } }}>
              {remove.saving ? 'Suppression en cours' : 'Supprimer'}
            </button>
          </>
        }
      >
        <p className="text-sm">{toDelete?.title}</p>
      </Modal>
    </Panel>
  )
}
