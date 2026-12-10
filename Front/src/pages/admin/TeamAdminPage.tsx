import { useState } from 'react'
import { ArrowDown, ArrowUp, BadgeCheck, Pencil, Plus, Trash2, UsersRound } from 'lucide-react'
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
import { PublicMediaSelect } from '@/components/admin/PublicMediaSelect'
import { AsyncBoundary } from '@/components/ui/AsyncBoundary'
import { useAsync } from '@/lib/useAsync'
import { useMutation } from '@/lib/useMutation'
import {
  emptyTeamForm,
  moveId,
  resetTeamCache,
  resolvePhoto,
  teamAdmin,
  toTeamForm,
  type ApiTeamMember,
  type TeamForm,
} from '@/lib/team'

function Skeleton() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="Chargement de l’équipe">
      {[0, 1, 2].map((i) => (
        <div key={i} className="skeleton h-72" />
      ))}
    </div>
  )
}

export function TeamAdminPage() {
  const state = useAsync(teamAdmin.list)
  const [editing, setEditing] = useState<ApiTeamMember | null>(null)
  const [form, setForm] = useState<TeamForm | null>(null)
  const [toDelete, setToDelete] = useState<ApiTeamMember | null>(null)
  const [notice, setNotice] = useState('')

  const save = useMutation(async () => {
    if (!form) return null
    return editing ? teamAdmin.update(editing.id, form) : teamAdmin.create(form)
  })
  const remove = useMutation((m: ApiTeamMember) => teamAdmin.remove(m.id))
  const reorder = useMutation((ids: number[]) => teamAdmin.reorder(ids))
  const toggle = useMutation((m: ApiTeamMember) => teamAdmin.update(m.id, { ...toTeamForm(m), published: !m.published }))

  const refresh = (message: string) => {
    resetTeamCache()
    setNotice(message)
    state.retry()
  }

  const set = <K extends keyof TeamForm>(key: K, value: TeamForm[K]) =>
    setForm((c) => (c ? { ...c, [key]: value } : c))

  const submit = async () => {
    if (!form || !form.name.trim() || !form.position.trim()) return
    if (await save.run()) {
      setForm(null)
      refresh(editing ? 'Membre enregistré.' : 'Membre ajouté.')
    }
  }

  const actionError = toggle.error ?? reorder.error

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Équipe pédagogique"
        description="Mettez à jour les portraits, les fonctions et les expertises affichés sur la page Équipe."
        actions={
          <button type="button" className="btn btn-primary btn-sm" onClick={() => { setEditing(null); setForm({ ...emptyTeamForm }) }}>
            <Plus className="size-4" aria-hidden="true" />
            Ajouter un membre
          </button>
        }
      />

      {notice ? <p role="status" className="alert alert-info alert-soft py-2 text-sm">{notice}</p> : null}
      {actionError ? <p role="alert" className="alert alert-error alert-soft py-2 text-sm">{actionError}</p> : null}

      <Panel
        title="Ordre d’affichage"
        description="Utilisez les flèches pour modifier l’ordre des portraits sur la page publique."
      >
        <AsyncBoundary
          state={state}
          skeleton={<Skeleton />}
          errorMessage="Impossible de charger l’équipe."
          isEmpty={(list) => list.length === 0}
          empty={
            <EmptyState
              icon={<UsersRound className="size-6" aria-hidden="true" />}
              title="Aucun membre"
              description="Ajoutez les intervenants qui composent l’équipe pédagogique du CEFISI."
              action={<button type="button" className="btn btn-primary" onClick={() => { setEditing(null); setForm({ ...emptyTeamForm }) }}>Ajouter un membre</button>}
            />
          }
        >
          {(list) => {
            const ids = list.map((m) => m.id)
            const move = async (m: ApiTeamMember, direction: -1 | 1) => {
              if (await reorder.run(moveId(ids, m.id, direction))) refresh('Ordre enregistré.')
            }
            return (
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {list.map((m, index) => (
                  <article key={m.id} className="card card-border bg-base-100 card-sm">
                    <figure className="relative">
                      <img src={resolvePhoto(m.photo)} alt={`${m.name}, ${m.position}`} className="aspect-[4/3] w-full object-cover object-top" />
                      <span className="badge badge-neutral absolute top-2 left-2">#{index + 1}</span>
                      {!m.published ? <span className="badge badge-warning absolute top-2 right-2">Masqué</span> : null}
                    </figure>
                    <div className="card-body gap-2">
                      <h3 className="card-title text-sm">
                        {m.name}
                        {m.leadership ? <BadgeCheck className="size-4 text-primary" aria-label="Cofondateur" /> : null}
                      </h3>
                      <p className="text-xs text-base-content/70">{m.position}</p>
                      <div className="flex flex-wrap gap-1">
                        {m.expertise.map((skill) => (
                          <span key={skill} className="badge badge-soft badge-sm">{skill}</span>
                        ))}
                      </div>
                      <div className="card-actions items-center gap-1 border-t border-base-300 pt-2">
                        <Toggle checked={m.published} label={`${m.published ? 'Masquer' : 'Publier'} ${m.name}`} onChange={async () => { if (await toggle.run(m)) refresh(m.published ? 'Membre masqué.' : 'Membre publié.') }} />
                        <span className="ml-auto flex gap-1">
                          <button type="button" className="btn btn-ghost btn-square btn-sm" disabled={index === 0 || reorder.saving} aria-label={`Monter ${m.name}`} onClick={() => move(m, -1)}>
                            <ArrowUp className="size-4" aria-hidden="true" />
                          </button>
                          <button type="button" className="btn btn-ghost btn-square btn-sm" disabled={index === list.length - 1 || reorder.saving} aria-label={`Descendre ${m.name}`} onClick={() => move(m, 1)}>
                            <ArrowDown className="size-4" aria-hidden="true" />
                          </button>
                          <button type="button" className="btn btn-ghost btn-square btn-sm" aria-label={`Modifier ${m.name}`} onClick={() => { setEditing(m); setForm(toTeamForm(m)) }}>
                            <Pencil className="size-4" aria-hidden="true" />
                          </button>
                          <button type="button" className="btn btn-ghost btn-square btn-sm text-error" aria-label={`Supprimer ${m.name}`} onClick={() => setToDelete(m)}>
                            <Trash2 className="size-4" aria-hidden="true" />
                          </button>
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )
          }}
        </AsyncBoundary>
      </Panel>

      <Modal
        open={form !== null}
        title={editing ? 'Modifier le membre' : 'Ajouter un membre'}
        description="Le portrait est une clé d’image livrée avec le site ou une adresse https."
        onClose={() => { setForm(null); save.clearError() }}
        footer={
          <>
            {save.error ? <p role="alert" className="mr-auto text-sm text-error">{save.error}</p> : null}
            <button type="button" className="btn btn-ghost" onClick={() => { setForm(null); save.clearError() }}>Annuler</button>
            <button type="button" className="btn btn-primary" onClick={submit} disabled={save.saving || !form?.name.trim() || !form?.position.trim()}>
              {save.saving ? <><span className="loading loading-spinner loading-sm" aria-hidden="true" /> Enregistrement en cours</> : 'Enregistrer'}
            </button>
          </>
        }
      >
        {form ? (
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Field label="Nom *" htmlFor="m-name">
              <input id="m-name" className={fieldClassName} maxLength={100} value={form.name} onChange={(e) => set('name', e.target.value)} />
            </Field>
            <Field label="Fonction *" htmlFor="m-pos">
              <input id="m-pos" className={fieldClassName} maxLength={100} value={form.position} onChange={(e) => set('position', e.target.value)} />
            </Field>
            <Field label="Domaine" htmlFor="m-focus" className="sm:col-span-2">
              <input id="m-focus" className={fieldClassName} maxLength={255} value={form.focus} onChange={(e) => set('focus', e.target.value)} />
            </Field>
            <Field label="Biographie" htmlFor="m-bio" className="sm:col-span-2">
              <textarea id="m-bio" className={textareaClassName} maxLength={3000} value={form.biography} onChange={(e) => set('biography', e.target.value)} />
            </Field>
            <Field label="Expertises" htmlFor="m-exp" hint="Séparées par des virgules.">
              <input id="m-exp" className={fieldClassName} value={form.expertise.join(', ')} onChange={(e) => set('expertise', e.target.value.split(',').map((v) => v.trim()).filter(Boolean))} />
            </Field>
            <PublicMediaSelect id="m-media" label="Portrait depuis la bibliothèque" kind="image" value={form.photo.startsWith('media:') ? form.photo : ''} onChange={(ref) => set('photo', ref)} />
            <Field label="Portrait" htmlFor="m-photo" hint="Clé (michel-plasse), adresse https ou media:identifiant.">
              <input id="m-photo" className={fieldClassName} maxLength={255} value={form.photo} onChange={(e) => set('photo', e.target.value)} />
            </Field>
            <label className="label cursor-pointer whitespace-normal justify-start gap-3 text-base-content">
              <Toggle checked={form.leadership} label="Cofondateur" onChange={(v) => set('leadership', v)} /> Cofondateur
            </label>
            <label className="label cursor-pointer whitespace-normal justify-start gap-3 text-base-content">
              <Toggle checked={form.published} label="Publié" onChange={(v) => set('published', v)} /> Publié sur le site
            </label>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={toDelete !== null}
        title="Retirer le membre"
        description="Le membre disparaît de l’équipe. L’action est tracée dans l’historique."
        onClose={() => { setToDelete(null); remove.clearError() }}
        footer={
          <>
            {remove.error ? <p role="alert" className="mr-auto text-sm text-error">{remove.error}</p> : null}
            <button type="button" className="btn btn-ghost" onClick={() => { setToDelete(null); remove.clearError() }}>Annuler</button>
            <button type="button" className="btn btn-error" disabled={remove.saving} onClick={async () => { if (toDelete && (await remove.run(toDelete)) !== null) { setToDelete(null); refresh('Membre retiré.') } }}>
              {remove.saving ? 'Suppression en cours' : 'Retirer'}
            </button>
          </>
        }
      >
        <p className="text-sm">{toDelete?.name}</p>
      </Modal>
    </div>
  )
}
