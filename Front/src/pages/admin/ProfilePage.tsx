import { useEffect, useState } from 'react'
import { Check, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AdminPageHeader, Field, Panel, fieldClassName } from '@/components/admin/AdminUI'
import { useAuth } from '@/lib/auth/AuthProvider'
import { isStrongPassword, passwordRules } from '@/lib/auth/password'
import { roleLabels } from '@/lib/db/types'
import { formatDate, formatDateTime } from '@/lib/format'
import { useMutation } from '@/lib/useMutation'
import { usersApi, type MyProfile } from '@/lib/users'

function IdentityAndInfo({ profile, onSaved }: { profile: MyProfile; onSaved: () => void }) {
  const { user, applyApiUser } = useAuth()
  const [form, setForm] = useState({
    firstName: profile.user.firstName,
    lastName: profile.user.lastName,
    phone: profile.user.phone ?? '',
    position: profile.user.position ?? '',
  })
  const [done, setDone] = useState(false)
  const save = useMutation(() => usersApi.updateProfile(form))
  const valid = form.firstName.trim() !== '' && form.lastName.trim() !== ''
  const set = (key: keyof typeof form, value: string) => { setForm((c) => ({ ...c, [key]: value })); setDone(false) }

  return (
    <Panel title="Mes informations" description="Le rôle et l’e-mail se modifient par un administrateur.">
      <div className="grid gap-x-4 sm:grid-cols-2">
        <Field label="Prénom *" htmlFor="p-first"><input id="p-first" className={fieldClassName} maxLength={100} value={form.firstName} onChange={(e) => set('firstName', e.target.value)} /></Field>
        <Field label="Nom *" htmlFor="p-last"><input id="p-last" className={fieldClassName} maxLength={100} value={form.lastName} onChange={(e) => set('lastName', e.target.value)} /></Field>
        <Field label="Téléphone" htmlFor="p-phone"><input id="p-phone" className={fieldClassName} maxLength={20} value={form.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
        <Field label="Poste" htmlFor="p-pos"><input id="p-pos" className={fieldClassName} maxLength={100} value={form.position} onChange={(e) => set('position', e.target.value)} /></Field>
        <Field label="E-mail" htmlFor="p-mail"><input id="p-mail" className={fieldClassName} value={profile.user.email} disabled /></Field>
        <Field label="Rôle" htmlFor="p-role"><input id="p-role" className={fieldClassName} value={user ? roleLabels[user.role] : ''} disabled /></Field>
      </div>
      {save.error ? <p role="alert" className="alert alert-error alert-soft mt-3 py-2 text-sm">{save.error}</p> : null}
      {done ? <p role="status" className="alert alert-success alert-soft mt-3 py-2 text-sm">Profil enregistré.</p> : null}
      <div className="mt-4 flex justify-end">
        <button type="button" className="btn btn-primary" disabled={!valid || save.saving} onClick={async () => { const updated = await save.run(); if (updated) { applyApiUser(updated); setDone(true); onSaved() } }}>
          {save.saving ? <><span className="loading loading-spinner loading-sm" aria-hidden="true" /> Enregistrement en cours</> : 'Enregistrer'}
        </button>
      </div>
    </Panel>
  )
}

function PasswordForm() {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [done, setDone] = useState(false)
  const save = useMutation(() => usersApi.changePassword(current, next))
  const matches = next !== '' && next === confirm
  const valid = current !== '' && isStrongPassword(next) && matches && next !== current

  return (
    <Panel title="Changer mon mot de passe" description="Saisissez votre mot de passe actuel, puis le nouveau deux fois.">
      <div className="grid gap-x-4 sm:grid-cols-2">
        <Field label="Mot de passe actuel *" htmlFor="pw-current" className="sm:col-span-2">
          <input id="pw-current" type="password" autoComplete="current-password" className={fieldClassName} maxLength={128} value={current} onChange={(e) => { setCurrent(e.target.value); setDone(false) }} />
        </Field>
        <Field label="Nouveau mot de passe *" htmlFor="pw-new">
          <input id="pw-new" type="password" autoComplete="new-password" className={fieldClassName} maxLength={128} value={next} onChange={(e) => { setNext(e.target.value); setDone(false) }} />
        </Field>
        <Field label="Confirmation *" htmlFor="pw-confirm" hint={confirm !== '' && !matches ? 'Les deux mots de passe ne correspondent pas.' : undefined}>
          <input id="pw-confirm" type="password" autoComplete="new-password" className={fieldClassName} maxLength={128} value={confirm} onChange={(e) => { setConfirm(e.target.value); setDone(false) }} />
        </Field>
      </div>
      <ul className="mt-2 grid gap-1 text-xs sm:grid-cols-2" aria-label="Règles du mot de passe">
        {passwordRules.map((rule) => {
          const ok = rule.test(next)
          return (
            <li key={rule.key} className={['flex items-center gap-1.5', ok ? 'text-success' : 'opacity-70'].join(' ')}>
              {ok ? <Check className="size-3.5" aria-hidden="true" /> : <X className="size-3.5" aria-hidden="true" />}
              {rule.label}
            </li>
          )
        })}
      </ul>
      {save.error ? <p role="alert" className="alert alert-error alert-soft mt-3 py-2 text-sm">{save.error}</p> : null}
      {done ? <p role="status" className="alert alert-success alert-soft mt-3 py-2 text-sm">Mot de passe modifié.</p> : null}
      <div className="mt-4 flex justify-end">
        <button type="button" className="btn btn-primary" disabled={!valid || save.saving} onClick={async () => { if ((await save.run()) !== null) { setCurrent(''); setNext(''); setConfirm(''); setDone(true) } }}>
          {save.saving ? <><span className="loading loading-spinner loading-sm" aria-hidden="true" /> Modification en cours</> : 'Modifier le mot de passe'}
        </button>
      </div>
    </Panel>
  )
}

export function ProfilePage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<MyProfile | null>(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    usersApi.myProfile().then(
      (result) => { if (!cancelled) { setProfile(result); setError(false) } },
      () => { if (!cancelled) setError(true) },
    )
    return () => { cancelled = true }
  }, [attempt])

  const isStudent = user?.role === 'etudiant'
  const isTeacher = user?.role === 'enseignant'

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader title="Mon profil" description="Vos informations, vos formations et votre mot de passe." />

      {error ? (
        <div role="alert" className="alert alert-error alert-soft">
          <span>Impossible de charger votre profil.</span>
          <button type="button" className="btn btn-sm" onClick={() => setAttempt((n) => n + 1)}>Réessayer</button>
        </div>
      ) : profile === null ? (
        <div className="flex flex-col gap-3" aria-busy="true" aria-label="Chargement du profil">
          <div className="skeleton h-24" /><div className="skeleton h-48" />
        </div>
      ) : (
        <>
          <div className="card card-border bg-base-100 card-sm">
            <div className="card-body flex-row items-center gap-4">
              <div className="avatar avatar-placeholder shrink-0">
                <div className="size-14 rounded-full bg-primary text-primary-content">
                  <span className="text-lg font-semibold">{profile.user.firstName[0]}{profile.user.lastName[0]}</span>
                </div>
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-base font-bold">{profile.user.firstName} {profile.user.lastName}</h2>
                <p className="truncate text-sm opacity-70">{user ? roleLabels[user.role] : ''}{profile.user.position ? `, ${profile.user.position}` : ''}</p>
                <p className="text-xs opacity-60">
                  Compte créé le {formatDate(profile.user.createdAt)}
                  {profile.user.lastLoginAt ? ` · Dernière connexion ${formatDateTime(profile.user.lastLoginAt)}` : ''}
                </p>
              </div>
            </div>
          </div>

          {isStudent ? (
            <Panel title="Mes inscriptions">
              {profile.enrollments.length === 0 ? (
                <p className="text-sm opacity-70">Vous n’êtes inscrit à aucune rentrée pour le moment. Contactez le secrétariat.</p>
              ) : (
                <ul className="menu w-full gap-1 p-0">
                  {profile.enrollments.map((e) => (
                    <li key={e.sessionId} className="flex-row items-center justify-between gap-2 px-3 py-2">
                      <span className="text-sm font-medium">{e.trainingTitle}</span>
                      <span className="text-xs opacity-70">Rentrée du {formatDate(e.startDate)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          ) : null}

          {isTeacher ? (
            <Panel title="Formations que j’anime" description="Les formations pour lesquelles vous avez créé des dossiers.">
              {profile.taughtTrainings.length === 0 ? (
                <p className="text-sm opacity-70">Aucune formation pour le moment : elles apparaissent dès que vous créez un dossier.</p>
              ) : (
                <ul className="flex flex-wrap gap-2">
                  {profile.taughtTrainings.map((t) => (
                    <li key={t.id}><Link className="badge badge-soft badge-lg" to={`/formations/${t.slug}`}>{t.title}</Link></li>
                  ))}
                </ul>
              )}
            </Panel>
          ) : null}

          <IdentityAndInfo profile={profile} onSaved={() => setAttempt((n) => n + 1)} />
          <PasswordForm />
        </>
      )}
    </div>
  )
}
