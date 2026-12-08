import { useEffect, useState } from 'react'
import { FolderOpen, FolderPlus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AdminPageHeader, EmptyState, Field, Modal, Panel, fieldClassName, selectClassName } from '@/components/admin/AdminUI'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth/AuthProvider'
import { documentsApi, type ApiFolder } from '@/lib/documents'
import type { ApiTraining } from '@/lib/trainings'
import { useMutation } from '@/lib/useMutation'

export function DossiersPage() {
  const { user } = useAuth()
  const isStaff = user?.role === 'enseignant' || user?.role === 'admin' || user?.role === 'super_admin'
  const [folders, setFolders] = useState<ApiFolder[] | null>(null)
  const [error, setError] = useState(false)
  const [reload, setReload] = useState(0)
  const [trainings, setTrainings] = useState<ApiTraining[]>([])
  const [form, setForm] = useState<{ name: string; trainingId: string } | null>(null)
  const create = useMutation(() => documentsApi.createFolder(form?.name.trim() ?? '', Number(form?.trainingId)))

  useEffect(() => {
    let cancelled = false
    documentsApi.folders().then(
      (list) => { if (!cancelled) { setFolders(list); setError(false) } },
      () => { if (!cancelled) setError(true) },
    )
    return () => { cancelled = true }
  }, [reload])

  useEffect(() => {
    if (isStaff) api.get<ApiTraining[]>('/trainings').then(setTrainings, () => setTrainings([]))
  }, [isStaff])

  const roots = (folders ?? []).filter((f) => f.parentId === null)
  const byTraining = roots.reduce<Record<string, ApiFolder[]>>((acc, f) => {
    ;(acc[f.trainingTitle] ??= []).push(f)
    return acc
  }, {})

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Mes dossiers"
        description="Les dossiers de vos formations, classés par formation."
        actions={
          isStaff ? (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setForm({ name: '', trainingId: '' })}>
              <FolderPlus className="size-4" aria-hidden="true" />Nouveau dossier
            </button>
          ) : undefined
        }
      />

      {error ? (
        <div role="alert" className="alert alert-error alert-soft">
          <span>Impossible de charger vos dossiers.</span>
          <button type="button" className="btn btn-sm" onClick={() => setReload((n) => n + 1)}>Réessayer</button>
        </div>
      ) : folders === null ? (
        <div className="flex flex-col gap-3" aria-busy="true" aria-label="Chargement des dossiers">
          <div className="skeleton h-24" /><div className="skeleton h-24" />
        </div>
      ) : roots.length === 0 ? (
        <Panel>
          <EmptyState
            icon={<FolderOpen className="size-6" aria-hidden="true" />}
            title={isStaff ? 'Aucun dossier pour le moment' : 'Aucun dossier disponible'}
            description={
              isStaff
                ? 'Créez un premier dossier pour une formation, puis déposez-y vos documents.'
                : 'Vous n’êtes inscrit à aucune formation pour le moment. Les dossiers apparaissent dès que le secrétariat vous inscrit à une rentrée.'
            }
          />
        </Panel>
      ) : (
        Object.entries(byTraining).map(([training, list]) => (
          <Panel key={training} title={training}>
            <ul className="menu w-full gap-1 p-0">
              {list.map((f) => (
                <li key={f.id}>
                  <Link to={`/intranet/dossiers/${f.id}`}><FolderOpen className="size-4" aria-hidden="true" />{f.name}</Link>
                </li>
              ))}
            </ul>
          </Panel>
        ))
      )}

      <Modal
        open={form !== null}
        title="Nouveau dossier"
        description="Un dossier appartient à une formation : seuls ses étudiants inscrits verront ses documents."
        onClose={() => { setForm(null); create.clearError() }}
        footer={
          <>
            {create.error ? <p role="alert" className="mr-auto text-sm text-error">{create.error}</p> : null}
            <button type="button" className="btn btn-ghost" onClick={() => setForm(null)}>Annuler</button>
            <button type="button" className="btn btn-primary" disabled={create.saving || !form || form.name.trim() === '' || form.trainingId === ''} onClick={async () => { if (await create.run()) { setForm(null); setReload((n) => n + 1) } }}>
              {create.saving ? <><span className="loading loading-spinner loading-sm" aria-hidden="true" /> Création en cours</> : 'Créer'}
            </button>
          </>
        }
      >
        {form ? (
          <div className="grid gap-x-4">
            <Field label="Nom *" htmlFor="df-name"><input id="df-name" className={fieldClassName} maxLength={150} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="Formation *" htmlFor="df-training">
              <select id="df-training" className={selectClassName} value={form.trainingId} onChange={(e) => setForm({ ...form, trainingId: e.target.value })}>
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
