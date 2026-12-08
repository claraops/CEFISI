import { useState } from 'react'
import { AdminPageHeader, Field, Panel, fieldClassName } from '@/components/admin/AdminUI'
import { useAuth } from '@/lib/auth/AuthProvider'
import { roleLabels } from '@/lib/db/types'
import { useMutation } from '@/lib/useMutation'
import { usersApi } from '@/lib/users'

export function ProfilePage() {
  const { user, applyApiUser } = useAuth()
  const [form, setForm] = useState({ firstName: user?.prenom ?? '', lastName: user?.nom ?? '', phone: '', position: '' })
  const [done, setDone] = useState(false)
  const save = useMutation(() => usersApi.updateProfile(form))
  const valid = form.firstName.trim() !== '' && form.lastName.trim() !== ''
  const set = (key: keyof typeof form, value: string) => { setForm((c) => ({ ...c, [key]: value })); setDone(false) }

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader title="Mon profil" description="Vos informations personnelles. Le rôle et l’e-mail se modifient par un administrateur." />
      <Panel>
        <div className="grid gap-x-4 sm:grid-cols-2">
          <Field label="Prénom *" htmlFor="p-first"><input id="p-first" className={fieldClassName} maxLength={100} value={form.firstName} onChange={(e) => set('firstName', e.target.value)} /></Field>
          <Field label="Nom *" htmlFor="p-last"><input id="p-last" className={fieldClassName} maxLength={100} value={form.lastName} onChange={(e) => set('lastName', e.target.value)} /></Field>
          <Field label="Téléphone" htmlFor="p-phone"><input id="p-phone" className={fieldClassName} maxLength={20} value={form.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
          <Field label="Poste" htmlFor="p-pos"><input id="p-pos" className={fieldClassName} maxLength={100} value={form.position} onChange={(e) => set('position', e.target.value)} /></Field>
          <Field label="E-mail" htmlFor="p-mail"><input id="p-mail" className={fieldClassName} value={user?.email ?? ''} disabled /></Field>
          <Field label="Rôle" htmlFor="p-role"><input id="p-role" className={fieldClassName} value={user ? roleLabels[user.role] : ''} disabled /></Field>
        </div>
        {save.error ? <p role="alert" className="alert alert-error alert-soft mt-3 py-2 text-sm">{save.error}</p> : null}
        {done ? <p role="status" className="alert alert-success alert-soft mt-3 py-2 text-sm">Profil enregistré.</p> : null}
        <div className="mt-4 flex justify-end">
          <button type="button" className="btn btn-primary" disabled={!valid || save.saving} onClick={async () => { const updated = await save.run(); if (updated) { applyApiUser({ ...updated, id: updated.id }); setDone(true) } }}>
            {save.saving ? <><span className="loading loading-spinner loading-sm" aria-hidden="true" /> Enregistrement en cours</> : 'Enregistrer'}
          </button>
        </div>
      </Panel>
    </div>
  )
}
