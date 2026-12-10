import { useEffect, useState } from 'react'
import { LockOpen, Pencil, Plus, Search, UserPlus, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  AdminPageHeader,
  EmptyState,
  Field,
  Modal,
  Panel,
  Toggle,
  fieldClassName,
  selectClassName,
} from '@/components/admin/AdminUI'
import { useAuth } from '@/lib/auth/AuthProvider'
import { formatDate, formatDateTime } from '@/lib/format'
import { sessionAdmin, type AdminSession } from '@/lib/trainings'
import { emptyUserForm, roleLabel, roleOptions, toUserForm, usersApi, type ApiEnrollment, type ApiUserAdmin, type UserForm, type UserPage } from '@/lib/users'
import { useMutation } from '@/lib/useMutation'

export function UsersAdminPage() {
  const { user: me } = useAuth()
  const isSuper = me?.role === 'super_admin'
  const [role, setRole] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')
  const [page, setPage] = useState(0)
  const [blockedOnly, setBlockedOnly] = useState(false)
  const [data, setData] = useState<UserPage | null>(null)
  const [error, setError] = useState(false)
  const [reload, setReload] = useState(0)
  const [notice, setNotice] = useState('')
  const [editing, setEditing] = useState<ApiUserAdmin | null>(null)
  const [form, setForm] = useState<UserForm | null>(null)
  const [enrollFor, setEnrollFor] = useState<ApiUserAdmin | null>(null)
  const [enrollments, setEnrollments] = useState<ApiEnrollment[]>([])
  const [sessions, setSessions] = useState<AdminSession[]>([])
  const [chosenSession, setChosenSession] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => { setDebounced(query); setPage(0) }, 300)
    return () => clearTimeout(timer)
  }, [query])

  useEffect(() => {
    let cancelled = false
    usersApi.list(role, debounced, page, blockedOnly).then(
      (result) => { if (!cancelled) { setData(result); setError(false) } },
      () => { if (!cancelled) setError(true) },
    )
    return () => { cancelled = true }
  }, [role, debounced, page, blockedOnly, reload])

  const save = useMutation(async () => {
    if (!form) return null
    return editing ? usersApi.update(editing.id, form) : usersApi.create(form)
  })
  const toggle = useMutation((u: ApiUserAdmin) => usersApi.update(u.id, { ...toUserForm(u), active: !u.active }))
  const unlock = useMutation((u: ApiUserAdmin) => usersApi.unlock(u.id))
  const enroll = useMutation((userId: number, sessionId: number) => usersApi.enroll(userId, sessionId))
  const withdraw = useMutation((userId: number, sessionId: number) => usersApi.withdraw(userId, sessionId))

  const refreshList = (message: string) => { setNotice(message); setReload((n) => n + 1) }
  const set = <K extends keyof UserForm>(key: K, value: UserForm[K]) => setForm((c) => (c ? { ...c, [key]: value } : c))
  const valid = form && form.firstName.trim() && form.lastName.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) && (editing || /^[a-zA-Z0-9._-]{3,50}$/.test(form.username))
  const canTouch = (u: ApiUserAdmin) => isSuper || (u.role !== 'SUPER_ADMIN' && u.role !== 'ADMIN') || u.id === Number(me?.id)
  const roles = roleOptions.filter((r) => isSuper || (r.value !== 'SUPER_ADMIN' && r.value !== 'ADMIN') || r.value === editing?.role)

  const submit = async () => {
    if (!valid) return
    if (await save.run()) {
      const created = editing === null
      setForm(null)
      refreshList(created ? 'Compte créé. Un e-mail permet à la personne de choisir son mot de passe.' : 'Compte enregistré.')
    }
  }

  const openEnrollments = async (u: ApiUserAdmin) => {
    setEnrollFor(u)
    setChosenSession('')
    const [list, all] = await Promise.all([usersApi.enrollmentsOf(u.id), sessionAdmin.list()])
    setEnrollments(list)
    setSessions(all)
  }
  const reloadEnrollments = async (u: ApiUserAdmin) => setEnrollments(await usersApi.enrollmentsOf(u.id))

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Utilisateurs"
        description="Créez les comptes, attribuez les rôles et inscrivez les étudiants aux rentrées."
        actions={
          <button type="button" className="btn btn-primary btn-sm" onClick={() => { setEditing(null); setForm({ ...emptyUserForm }) }}>
            <Plus className="size-4" aria-hidden="true" />Nouveau compte
          </button>
        }
      />

      {notice ? <p role="status" className="alert alert-info alert-soft py-2 text-sm">{notice}</p> : null}
      {toggle.error || unlock.error ? <p role="alert" className="alert alert-error alert-soft py-2 text-sm">{toggle.error ?? unlock.error}</p> : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <select className={`${selectClassName} sm:max-w-48`} aria-label="Filtrer par rôle" value={role ?? ''} onChange={(e) => { setRole(e.target.value || null); setPage(0) }}>
          <option value="">Tous les rôles</option>
          {roleOptions.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
        <label className="label cursor-pointer whitespace-normal gap-2 text-base-content">
          <input type="checkbox" className="toggle toggle-sm" checked={blockedOnly} onChange={(e) => { setBlockedOnly(e.target.checked); setPage(0) }} />
          Comptes bloqués seulement
        </label>
        <label className="input w-full sm:ml-auto sm:max-w-xs">
          <Search className="size-4 opacity-60" aria-hidden="true" />
          <input type="search" placeholder="Nom, identifiant, e-mail" aria-label="Rechercher un compte" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>

      <Panel>
        {error ? (
          <div role="alert" className="alert alert-error alert-soft">
            <span>Impossible de charger les comptes.</span>
            <button type="button" className="btn btn-sm" onClick={() => setReload((n) => n + 1)}>Réessayer</button>
          </div>
        ) : data === null ? (
          <div className="flex flex-col gap-2" aria-busy="true" aria-label="Chargement des comptes">
            {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-12" />)}
          </div>
        ) : data.content.length === 0 ? (
          <EmptyState icon={<UsersRound className="size-6" aria-hidden="true" />} title="Aucun compte ne correspond" description="Changez le filtre ou la recherche, ou créez un compte." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="table table-sm">
                <thead>
                  <tr><th>Nom</th><th>Rôle</th><th className="hidden md:table-cell">Dernière connexion</th><th>Actif</th><th><span className="sr-only">Actions</span></th></tr>
                </thead>
                <tbody>
                  {data.content.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <p className="font-medium">{u.firstName} {u.lastName}</p>
                        <p className="text-xs opacity-70">{u.username} · {u.email}</p>
                      </td>
                      <td>
                        <span className="badge badge-soft badge-sm">{roleLabel(u.role)}</span>
                        {u.blocked ? <span className="badge badge-error badge-soft badge-sm ml-1">Bloqué</span> : null}
                      </td>
                      <td className="hidden text-xs md:table-cell">{u.lastLoginAt ? formatDateTime(u.lastLoginAt) : 'Jamais'}</td>
                      <td>
                        <Toggle checked={u.active} label={`${u.active ? 'Désactiver' : 'Activer'} ${u.username}`} onChange={async () => { if (canTouch(u) && (await toggle.run(u))) refreshList(u.active ? 'Compte désactivé.' : 'Compte activé.') }} />
                      </td>
                      <td className="whitespace-nowrap text-right">
                        {u.blocked ? (
                          <button type="button" className="btn btn-ghost btn-sm" disabled={unlock.saving} onClick={async () => { if ((await unlock.run(u)) !== null) refreshList('Compte débloqué.') }}>
                            <LockOpen className="size-4" aria-hidden="true" />Débloquer
                          </button>
                        ) : null}
                        {u.role === 'STUDENT' ? (
                          <button type="button" className="btn btn-ghost btn-square btn-sm" aria-label={`Inscriptions de ${u.username}`} onClick={() => openEnrollments(u)}>
                            <UserPlus className="size-4" aria-hidden="true" />
                          </button>
                        ) : null}
                        {canTouch(u) ? (
                          <button type="button" className="btn btn-ghost btn-square btn-sm" aria-label={`Modifier ${u.username}`} onClick={() => { setEditing(u); setForm(toUserForm(u)) }}>
                            <Pencil className="size-4" aria-hidden="true" />
                          </button>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {data.totalPages > 1 ? (
              <div className="join mt-3 flex justify-center">
                <button type="button" className="btn join-item btn-sm" disabled={page === 0} onClick={() => setPage(page - 1)}>Précédent</button>
                <span className="btn join-item btn-sm btn-disabled">{page + 1} / {data.totalPages}</span>
                <button type="button" className="btn join-item btn-sm" disabled={page + 1 >= data.totalPages} onClick={() => setPage(page + 1)}>Suivant</button>
              </div>
            ) : null}
          </>
        )}
      </Panel>

      <p className="flex items-center gap-2 text-xs opacity-70">
        <LockOpen className="size-3.5" aria-hidden="true" />
        Un compte verrouillé après des échecs de connexion se débloque dans <Link className="link" to="/admin/securite">Paramètres et sécurité</Link>.
      </p>

      <Modal
        open={form !== null}
        title={editing ? 'Modifier le compte' : 'Nouveau compte'}
        description={editing ? undefined : 'Aucun mot de passe n’est saisi : la personne reçoit un lien pour le choisir.'}
        onClose={() => { setForm(null); save.clearError() }}
        footer={
          <>
            {save.error ? <p role="alert" className="mr-auto text-sm text-error">{save.error}</p> : null}
            <button type="button" className="btn btn-ghost" onClick={() => { setForm(null); save.clearError() }}>Annuler</button>
            <button type="button" className="btn btn-primary" onClick={submit} disabled={save.saving || !valid}>
              {save.saving ? <><span className="loading loading-spinner loading-sm" aria-hidden="true" /> Enregistrement en cours</> : 'Enregistrer'}
            </button>
          </>
        }
      >
        {form ? (
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Field label="Prénom *" htmlFor="u-first"><input id="u-first" className={fieldClassName} maxLength={100} value={form.firstName} onChange={(e) => set('firstName', e.target.value)} /></Field>
            <Field label="Nom *" htmlFor="u-last"><input id="u-last" className={fieldClassName} maxLength={100} value={form.lastName} onChange={(e) => set('lastName', e.target.value)} /></Field>
            <Field label="Identifiant *" htmlFor="u-name" hint={editing ? 'Non modifiable.' : '3 à 50 caractères : lettres, chiffres, point, tiret.'}>
              <input id="u-name" className={fieldClassName} maxLength={50} disabled={editing !== null} value={form.username} onChange={(e) => set('username', e.target.value)} />
            </Field>
            <Field label="E-mail *" htmlFor="u-mail"><input id="u-mail" type="email" className={fieldClassName} maxLength={255} value={form.email} onChange={(e) => set('email', e.target.value)} /></Field>
            <Field label="Rôle *" htmlFor="u-role">
              <select id="u-role" className={selectClassName} value={form.role} disabled={editing?.id === Number(me?.id)} onChange={(e) => set('role', e.target.value as UserForm['role'])}>
                {roles.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </Field>
            <Field label="Téléphone" htmlFor="u-phone"><input id="u-phone" className={fieldClassName} maxLength={20} value={form.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
            <Field label="Poste" htmlFor="u-pos" className="sm:col-span-2"><input id="u-pos" className={fieldClassName} maxLength={100} value={form.position} onChange={(e) => set('position', e.target.value)} /></Field>
            {editing ? (
              <label className="label cursor-pointer whitespace-normal justify-start gap-3 text-base-content">
                <Toggle checked={form.active} label="Compte actif" onChange={(v) => set('active', v)} /> Compte actif
              </label>
            ) : null}
          </div>
        ) : null}
      </Modal>

      <Modal
        open={enrollFor !== null}
        title={enrollFor ? `Inscriptions de ${enrollFor.firstName} ${enrollFor.lastName}` : ''}
        description="Une inscription est refusée si la rentrée est complète."
        onClose={() => { setEnrollFor(null); enroll.clearError(); withdraw.clearError() }}
      >
        {enrollFor ? (
          <>
            {enroll.error || withdraw.error ? <p role="alert" className="alert alert-error alert-soft py-2 text-sm">{enroll.error ?? withdraw.error}</p> : null}
            {enrollments.length === 0 ? <p className="text-sm opacity-70">Aucune inscription pour le moment.</p> : (
              <ul className="menu w-full gap-1 p-0">
                {enrollments.map((e) => (
                  <li key={e.sessionId} className="flex-row items-center justify-between gap-2">
                    <span className="text-sm">{e.trainingTitle}, {formatDate(e.startDate)}</span>
                    <button type="button" className="btn btn-ghost btn-sm text-error" disabled={withdraw.saving} onClick={async () => { if ((await withdraw.run(enrollFor.id, e.sessionId)) !== null) await reloadEnrollments(enrollFor) }}>Retirer</button>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex gap-2">
              <select className={selectClassName} aria-label="Rentrée" value={chosenSession} onChange={(e) => setChosenSession(e.target.value)}>
                <option value="">Choisir une rentrée</option>
                {sessions.filter((s) => !enrollments.some((e) => e.sessionId === s.id)).map((s) => <option key={s.id} value={s.id}>{s.trainingTitle}, {formatDate(s.startDate)} ({s.enrolled}/{s.capacity})</option>)}
              </select>
              <button type="button" className="btn btn-primary" disabled={!chosenSession || enroll.saving} onClick={async () => { if ((await enroll.run(enrollFor.id, Number(chosenSession))) !== null) { setChosenSession(''); await reloadEnrollments(enrollFor) } }}>Inscrire</button>
            </div>
          </>
        ) : null}
      </Modal>
    </div>
  )
}
