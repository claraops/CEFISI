import { useState } from 'react'
import { CalendarDays, Pencil, Plus, Trash2 } from 'lucide-react'
import { EmptyState, Field, Modal, Panel, Toggle, fieldClassName, selectClassName, textareaClassName } from '@/components/admin/AdminUI'
import { AsyncBoundary } from '@/components/ui/AsyncBoundary'
import { Button } from '@/components/ui/Button'
import { formatDate } from '@/lib/format'
import { useAsync } from '@/lib/useAsync'
import { useMutation } from '@/lib/useMutation'
import {
  modeLabel,
  resetCatalogCache,
  sessionAdmin,
  sessionModes,
  sessionStatusLabels,
  trainingAdmin,
  type AdminSession,
  type SessionForm,
} from '@/lib/trainings'

const emptyForm = (slug: string): SessionForm => ({
  trainingSlug: slug,
  startDate: '',
  endDate: '',
  location: 'Créteil',
  status: 'OPEN',
  mode: 'ONSITE',
  capacity: 18,
  note: '',
  published: true,
})

function Skeleton() {
  return (
    <div className="flex flex-col gap-2" aria-busy="true" aria-label="Chargement des rentrées">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-14 animate-pulse rounded border border-brand-line bg-slate-100" />
      ))}
    </div>
  )
}

export function SessionsAdmin() {
  const state = useAsync(async () => ({
    sessions: await sessionAdmin.list(),
    trainings: await trainingAdmin.list(),
  }))
  const [editing, setEditing] = useState<AdminSession | null>(null)
  const [form, setForm] = useState<SessionForm | null>(null)
  const [toDelete, setToDelete] = useState<AdminSession | null>(null)
  const [notice, setNotice] = useState('')

  const save = useMutation(async () => {
    if (!form) return null
    return editing ? sessionAdmin.update(editing.id, form) : sessionAdmin.create(form)
  })
  const remove = useMutation((s: AdminSession) => sessionAdmin.remove(s.id))

  const refresh = (message: string) => {
    resetCatalogCache()
    setNotice(message)
    state.retry()
  }

  const set = <K extends keyof SessionForm>(key: K, value: SessionForm[K]) =>
    setForm((c) => (c ? { ...c, [key]: value } : c))

  const submit = async () => {
    if (!form || !form.trainingSlug || !form.startDate) return
    if (await save.run()) {
      setForm(null)
      refresh(editing ? 'Rentrée enregistrée.' : 'Rentrée créée.')
    }
  }

  const firstSlug = state.data?.trainings[0]?.slug ?? ''
  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm(firstSlug))
  }

  return (
    <Panel
      actions={
        <Button size="sm" onClick={openCreate} disabled={!firstSlug}>
          <Plus className="size-4" aria-hidden="true" />
          Nouvelle rentrée
        </Button>
      }
    >
      {notice ? (
        <p role="status" className="alert alert-info alert-soft mb-3 py-2 text-sm">{notice}</p>
      ) : null}
      <AsyncBoundary
        state={state}
        skeleton={<Skeleton />}
        errorMessage="Impossible de charger les rentrées."
        isEmpty={(d) => d.sessions.length === 0}
        empty={
          <EmptyState
            icon={<CalendarDays className="size-6" aria-hidden="true" />}
            title="Aucune rentrée programmée"
            description="Programmez une rentrée pour qu'elle apparaisse sur l'accueil et dans la fiche de la formation."
            action={<Button onClick={openCreate} disabled={!firstSlug}>Créer une rentrée</Button>}
          />
        }
      >
        {({ sessions }) => (
          <ul className="flex flex-col gap-2">
            {sessions.map((s) => (
              <li key={s.id} className="flex flex-col gap-2 rounded border border-brand-line/80 bg-white p-3 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">{s.trainingTitle}</p>
                  <p className="text-xs text-brand-muted">
                    {formatDate(s.startDate)} · {modeLabel(s.mode)} · {sessionStatusLabels[s.status]} · {s.enrolled}/{s.capacity} inscrits
                    {s.published ? '' : ' · Brouillon'}
                  </p>
                </div>
                <div className="flex gap-1">
                  <button type="button" aria-label={`Modifier la rentrée du ${formatDate(s.startDate)}`} onClick={() => { setEditing(s); setForm({ trainingSlug: s.trainingSlug, startDate: s.startDate, endDate: s.endDate ?? '', location: s.location ?? '', status: s.status, mode: s.mode, capacity: s.capacity, note: s.note ?? '', published: s.published }) }} className="inline-flex size-10 items-center justify-center rounded border border-brand-line text-brand-muted hover:text-ink">
                    <Pencil className="size-4" aria-hidden="true" />
                  </button>
                  <button type="button" aria-label={`Supprimer la rentrée du ${formatDate(s.startDate)}`} onClick={() => setToDelete(s)} className="inline-flex size-10 items-center justify-center rounded border border-red-200 text-red-600 hover:bg-red-50">
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </AsyncBoundary>

      <Modal
        open={form !== null}
        title={editing ? 'Modifier la rentrée' : 'Nouvelle rentrée'}
        description="Le nombre d'inscrits est calculé, il ne se saisit pas."
        onClose={() => { setForm(null); save.clearError() }}
        footer={
          <>
            {save.error ? <p role="alert" className="mr-auto text-sm text-error">{save.error}</p> : null}
            <button type="button" className="btn btn-ghost" onClick={() => { setForm(null); save.clearError() }}>Annuler</button>
            <button type="button" className="btn btn-primary" onClick={submit} disabled={save.saving || !form?.startDate || !form?.trainingSlug}>
              {save.saving ? <><span className="loading loading-spinner loading-sm" aria-hidden="true" /> Enregistrement en cours</> : 'Enregistrer'}
            </button>
          </>
        }
      >
        {form ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Formation *" htmlFor="s-training" className="sm:col-span-2">
              <select id="s-training" className={selectClassName} value={form.trainingSlug} onChange={(e) => set('trainingSlug', e.target.value)}>
                {state.data?.trainings.map((t) => <option key={t.slug} value={t.slug}>{t.title}</option>)}
              </select>
            </Field>
            <Field label="Début *" htmlFor="s-start">
              <input id="s-start" type="date" className={fieldClassName} value={form.startDate} onChange={(e) => set('startDate', e.target.value)} />
            </Field>
            <Field label="Fin" htmlFor="s-end">
              <input id="s-end" type="date" className={fieldClassName} min={form.startDate} value={form.endDate} onChange={(e) => set('endDate', e.target.value)} />
            </Field>
            <Field label="Lieu" htmlFor="s-loc">
              <input id="s-loc" className={fieldClassName} maxLength={150} value={form.location} onChange={(e) => set('location', e.target.value)} />
            </Field>
            <Field label="Mode" htmlFor="s-mode">
              <select id="s-mode" className={selectClassName} value={form.mode} onChange={(e) => set('mode', e.target.value as SessionForm['mode'])}>
                {sessionModes.map((m) => <option key={m} value={m}>{modeLabel(m)}</option>)}
              </select>
            </Field>
            <Field label="Statut" htmlFor="s-status">
              <select id="s-status" className={selectClassName} value={form.status} onChange={(e) => set('status', e.target.value as SessionForm['status'])}>
                {Object.entries(sessionStatusLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </Field>
            <Field label="Places" htmlFor="s-cap">
              <input id="s-cap" type="number" min={0} max={500} className={fieldClassName} value={form.capacity} onChange={(e) => set('capacity', Number(e.target.value))} />
            </Field>
            <Field label="Note" htmlFor="s-note" className="sm:col-span-2">
              <textarea id="s-note" className={textareaClassName} maxLength={255} value={form.note} onChange={(e) => set('note', e.target.value)} />
            </Field>
            <label className="label cursor-pointer whitespace-normal justify-start gap-3 text-base-content">
              <Toggle checked={form.published} label="Publiée" onChange={(v) => set('published', v)} /> Publiée sur le site
            </label>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={toDelete !== null}
        title="Supprimer la rentrée"
        description="Impossible si des personnes y sont inscrites. L'action est tracée dans l'historique."
        onClose={() => { setToDelete(null); remove.clearError() }}
        footer={
          <>
            {remove.error ? <p role="alert" className="mr-auto text-sm text-error">{remove.error}</p> : null}
            <button type="button" className="btn btn-ghost" onClick={() => { setToDelete(null); remove.clearError() }}>Annuler</button>
            <button type="button" className="btn btn-error" disabled={remove.saving} onClick={async () => { if (toDelete && (await remove.run(toDelete)) !== null) { setToDelete(null); refresh('Rentrée supprimée.') } }}>
              {remove.saving ? 'Suppression en cours' : 'Supprimer'}
            </button>
          </>
        }
      >
        <p className="text-sm text-ink">{toDelete ? `${toDelete.trainingTitle}, ${formatDate(toDelete.startDate)}` : ''}</p>
      </Modal>
    </Panel>
  )
}
