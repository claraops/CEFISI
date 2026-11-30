import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  Mail,
  Pencil,
  Phone,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react'
import { useAuth } from '@/lib/auth/AuthProvider'
import { dataStore } from '@/lib/db/store'
import { useDatabase } from '@/lib/db/useDatabase'
import {
  roleDescriptions,
  roleLabels,
  type Role,
  type UserStatus,
  type Utilisateur,
} from '@/lib/db/types'
import { fullName, initials } from '@/lib/format'
import {
  AdminPageHeader,
  EmptyState,
  Field,
  Modal,
  Panel,
  StatCard,
  fieldClassName,
} from '@/components/admin/AdminUI'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'

const roles: Role[] = ['super_admin', 'admin', 'enseignant', 'etudiant']

const statusLabels: Record<UserStatus, string> = {
  actif: 'Actif',
  inactif: 'Désactivé',
  bloque: 'Bloqué',
}

const statusStyles: Record<UserStatus, string> = {
  actif: 'bg-teal-100 text-teal-800',
  inactif: 'bg-slate-100 text-slate-600',
  bloque: 'bg-rose-100 text-rose-700',
}

type UserDraft = {
  prenom: string
  nom: string
  email: string
  role: Role
  statut: UserStatus
  telephone: string
  poste: string
  motDePasse: string
}

function emptyDraft(): UserDraft {
  return {
    prenom: '',
    nom: '',
    email: '',
    role: 'etudiant',
    statut: 'actif',
    telephone: '',
    poste: '',
    motDePasse: 'Cefisi2026!',
  }
}

export function UsersAdminPage() {
  const { user: currentUser } = useAuth()
  const database = useDatabase()

  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<'tous' | Role>('tous')
  const [statusFilter, setStatusFilter] = useState<'tous' | UserStatus>('tous')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editing, setEditing] = useState<Utilisateur | null>(null)
  const [draft, setDraft] = useState<UserDraft>(emptyDraft)
  const [notice, setNotice] = useState('')

  const actorName = currentUser ? fullName(currentUser.prenom, currentUser.nom) : 'Administrateur'

  const activeSuperAdmins = database.utilisateurs.filter(
    (compte) => compte.role === 'super_admin' && compte.statut === 'actif',
  )

  const utilisateurs = useMemo(() => {
    const normalized = query.trim().toLowerCase()

    return [...database.utilisateurs]
      .filter((compte) => roleFilter === 'tous' || compte.role === roleFilter)
      .filter((compte) => statusFilter === 'tous' || compte.statut === statusFilter)
      .filter((compte) =>
        normalized === ''
          ? true
          : [compte.prenom, compte.nom, compte.email, compte.poste ?? '']
              .join(' ')
              .toLowerCase()
              .includes(normalized),
      )
      .sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))
  }, [database.utilisateurs, query, roleFilter, statusFilter])

  function openCreate() {
    setEditing(null)
    setDraft(emptyDraft())
    setNotice('')
    setIsModalOpen(true)
  }

  function openEdit(compte: Utilisateur) {
    setEditing(compte)
    setDraft({
      prenom: compte.prenom,
      nom: compte.nom,
      email: compte.email,
      role: compte.role,
      statut: compte.statut,
      telephone: compte.telephone ?? '',
      poste: compte.poste ?? '',
      motDePasse: compte.motDePasse,
    })
    setNotice('')
    setIsModalOpen(true)
  }

  function isLastActiveSuperAdmin(compte: Utilisateur) {
    return (
      compte.role === 'super_admin' &&
      compte.statut === 'actif' &&
      activeSuperAdmins.length <= 1
    )
  }

  function save() {
    if (draft.prenom.trim() === '' || draft.nom.trim() === '') {
      setNotice('Le prénom et le nom sont obligatoires.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) {
      setNotice('Indiquez une adresse e-mail valide.')
      return
    }

    const duplicate = database.utilisateurs.some(
      (compte) =>
        compte.email.toLowerCase() === draft.email.trim().toLowerCase() &&
        compte.id !== editing?.id,
    )

    if (duplicate) {
      setNotice('Un compte utilise déjà cette adresse e-mail.')
      return
    }

    if (editing) {
      if (isLastActiveSuperAdmin(editing) && draft.role !== 'super_admin') {
        setNotice('Impossible de retirer le dernier super administrateur actif.')
        return
      }

      if (isLastActiveSuperAdmin(editing) && draft.statut !== 'actif') {
        setNotice('Impossible de désactiver le dernier super administrateur actif.')
        return
      }

      dataStore.updateUtilisateur(editing.id, {
        prenom: draft.prenom.trim(),
        nom: draft.nom.trim(),
        email: draft.email.trim(),
        role: draft.role,
        statut: draft.statut,
        telephone: draft.telephone.trim() || undefined,
        poste: draft.poste.trim() || undefined,
        motDePasse: draft.motDePasse,
      })

      dataStore.addJournal({
        type: 'utilisateur',
        action: 'Mise à jour d’un compte',
        cible: `${fullName(draft.prenom, draft.nom)} · ${roleLabels[draft.role]}`,
        acteurId: currentUser?.id,
        acteurNom: actorName,
        statut: 'succes',
      })
    } else {
      dataStore.addUtilisateur({
        prenom: draft.prenom.trim(),
        nom: draft.nom.trim(),
        email: draft.email.trim(),
        role: draft.role,
        statut: draft.statut,
        telephone: draft.telephone.trim() || undefined,
        poste: draft.poste.trim() || undefined,
        motDePasse: draft.motDePasse,
      })

      dataStore.addJournal({
        type: 'utilisateur',
        action: 'Création d’un compte',
        cible: `${fullName(draft.prenom, draft.nom)} · ${roleLabels[draft.role]}`,
        acteurId: currentUser?.id,
        acteurNom: actorName,
        statut: 'succes',
      })
    }

    setIsModalOpen(false)
    setEditing(null)
  }

  function toggleStatus(compte: Utilisateur) {
    if (compte.id === currentUser?.id) {
      setNotice('Vous ne pouvez pas désactiver votre propre compte.')
      return
    }

    if (isLastActiveSuperAdmin(compte)) {
      setNotice('Impossible de désactiver le dernier super administrateur actif.')
      return
    }

    const next: UserStatus = compte.statut === 'actif' ? 'inactif' : 'actif'
    dataStore.updateUtilisateur(compte.id, { statut: next })
    dataStore.addJournal({
      type: 'utilisateur',
      action: next === 'actif' ? 'Réactivation d’un compte' : 'Désactivation d’un compte',
      cible: fullName(compte.prenom, compte.nom),
      acteurId: currentUser?.id,
      acteurNom: actorName,
      statut: 'succes',
    })
  }

  function remove(compte: Utilisateur) {
    if (compte.id === currentUser?.id) {
      setNotice('Vous ne pouvez pas supprimer votre propre compte.')
      return
    }

    if (isLastActiveSuperAdmin(compte)) {
      setNotice('Impossible de supprimer le dernier super administrateur actif.')
      return
    }

    if (!window.confirm(`Supprimer définitivement le compte de ${fullName(compte.prenom, compte.nom)} ?`)) {
      return
    }

    dataStore.deleteUtilisateur(compte.id)
    dataStore.addJournal({
      type: 'utilisateur',
      action: 'Suppression d’un compte',
      cible: fullName(compte.prenom, compte.nom),
      acteurId: currentUser?.id,
      acteurNom: actorName,
      statut: 'succes',
    })
  }

  const roleCounts = roles.map((role) => ({
    role,
    count: database.utilisateurs.filter((compte) => compte.role === role).length,
  }))

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow="Utilisateurs"
        title="Comptes et accès"
        description="Gérez les rôles, les statuts et les accès à l’administration et à l’intranet."
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" />
            Nouveau compte
          </Button>
        }
      />

      {notice ? (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
          <span className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {notice}
          </span>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="shrink-0 font-bold text-amber-700 hover:text-amber-900"
          >
            Fermer
          </button>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Comptes"
          value={database.utilisateurs.length}
          detail={`${database.utilisateurs.filter((compte) => compte.statut === 'actif').length} actifs`}
          icon={<Users className="size-5" aria-hidden="true" />}
          tone="sky"
        />
        <StatCard
          label="Super admins"
          value={roleCounts.find((item) => item.role === 'super_admin')?.count ?? 0}
          detail="Accès complet"
          icon={<ShieldCheck className="size-5" aria-hidden="true" />}
          tone="violet"
        />
        <StatCard
          label="Enseignants"
          value={roleCounts.find((item) => item.role === 'enseignant')?.count ?? 0}
          detail="Accès intranet pédagogique"
          icon={<UserCheck className="size-5" aria-hidden="true" />}
          tone="teal"
        />
        <StatCard
          label="Étudiants"
          value={roleCounts.find((item) => item.role === 'etudiant')?.count ?? 0}
          detail="Accès intranet apprenant"
          icon={<Users className="size-5" aria-hidden="true" />}
          tone="amber"
        />
      </div>

      <Panel>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher un nom, un e-mail ou un poste…"
              className="h-11 w-full rounded-xl border border-brand-line bg-slate-50 pr-3 pl-10 text-sm text-ink transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:outline-none"
              aria-label="Rechercher un compte"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(event) =>
              setRoleFilter(event.target.value === 'tous' ? 'tous' : (event.target.value as Role))
            }
            className="h-11 rounded-xl border border-brand-line bg-slate-50 px-3 text-sm font-medium text-ink focus:border-sky-400 focus:bg-white focus:outline-none"
            aria-label="Filtrer par rôle"
          >
            <option value="tous">Tous les rôles</option>
            {roles.map((role) => (
              <option key={role} value={role}>
                {roleLabels[role]}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value === 'tous' ? 'tous' : (event.target.value as UserStatus),
              )
            }
            className="h-11 rounded-xl border border-brand-line bg-slate-50 px-3 text-sm font-medium text-ink focus:border-sky-400 focus:bg-white focus:outline-none"
            aria-label="Filtrer par statut"
          >
            <option value="tous">Tous les statuts</option>
            {(['actif', 'inactif', 'bloque'] as UserStatus[]).map((statut) => (
              <option key={statut} value={statut}>
                {statusLabels[statut]}
              </option>
            ))}
          </select>
        </div>

        {utilisateurs.length === 0 ? (
          <EmptyState
            icon={<Users className="size-6" aria-hidden="true" />}
            title="Aucun compte"
            description="Aucun compte ne correspond à ces filtres. Ajustez la recherche ou créez un nouveau compte."
            action={
              <Button size="sm" onClick={openCreate}>
                <Plus className="size-4" aria-hidden="true" />
                Créer un compte
              </Button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-brand-line text-[10px] font-bold tracking-[0.1em] text-slate-400 uppercase">
                  <th className="py-2.5 pr-3 font-bold">Compte</th>
                  <th className="px-3 py-2.5 font-bold">Rôle</th>
                  <th className="px-3 py-2.5 font-bold">Statut</th>
                  <th className="px-3 py-2.5 font-bold">Dernière connexion</th>
                  <th className="py-2.5 pl-3 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-line/70">
                {utilisateurs.map((compte) => {
                  const isSelf = compte.id === currentUser?.id

                  return (
                    <tr key={compte.id} className="align-top">
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-teal-500 text-xs font-bold text-white">
                            {initials(fullName(compte.prenom, compte.nom))}
                          </span>
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 font-bold text-ink">
                              {fullName(compte.prenom, compte.nom)}
                              {isSelf ? (
                                <span className="rounded-full bg-sky-100 px-1.5 py-0.5 text-[9px] font-bold text-sky-700">
                                  vous
                                </span>
                              ) : null}
                            </p>
                            <p className="truncate text-[11px] text-brand-muted">{compte.email}</p>
                            {compte.poste ? (
                              <p className="truncate text-[11px] text-slate-400">{compte.poste}</p>
                            ) : null}
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                          {roleLabels[compte.role]}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${statusStyles[compte.statut]}`}
                        >
                          {statusLabels[compte.statut]}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-[11px] text-brand-muted">
                        {compte.derniereConnexion
                          ? new Intl.DateTimeFormat('fr-FR', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            }).format(new Date(compte.derniereConnexion))
                          : 'Jamais connecté'}
                      </td>
                      <td className="py-3 pl-3">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => toggleStatus(compte)}
                            className="inline-flex size-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-amber-50 hover:text-amber-700"
                            aria-label={`${compte.statut === 'actif' ? 'Désactiver' : 'Activer'} ${fullName(compte.prenom, compte.nom)}`}
                            title={compte.statut === 'actif' ? 'Désactiver' : 'Activer'}
                          >
                            {compte.statut === 'actif' ? (
                              <UserX className="size-4" aria-hidden="true" />
                            ) : (
                              <UserCheck className="size-4" aria-hidden="true" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(compte)}
                            className="inline-flex size-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-ink"
                            aria-label={`Modifier ${fullName(compte.prenom, compte.nom)}`}
                          >
                            <Pencil className="size-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => remove(compte)}
                            className="inline-flex size-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                            aria-label={`Supprimer ${fullName(compte.prenom, compte.nom)}`}
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-xs leading-5 text-sky-900">
        <p className="flex items-center gap-2 font-bold">
          <ShieldAlert className="size-4" aria-hidden="true" />
          Garde-fous appliqués
        </p>
        <p className="mt-1 text-sky-800/80">
          Le dernier super administrateur actif ne peut être ni supprimé, ni désactivé, ni rétrogradé.
          Vous ne pouvez pas désactiver ou supprimer votre propre compte.
        </p>
      </div>

      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editing ? 'Modifier le compte' : 'Nouveau compte'}
        description="Les identifiants de démonstration sont locaux. En production, l’authentification sera assurée par l’API."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Annuler
            </Button>
            <Button onClick={save}>{editing ? 'Enregistrer' : 'Créer le compte'}</Button>
          </>
        }
      >
        {notice ? (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {notice}
          </p>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Prénom" htmlFor="user-prenom">
            <input
              id="user-prenom"
              value={draft.prenom}
              onChange={(event) => setDraft({ ...draft, prenom: event.target.value })}
              className={fieldClassName}
              placeholder="Clara"
            />
          </Field>
          <Field label="Nom" htmlFor="user-nom">
            <input
              id="user-nom"
              value={draft.nom}
              onChange={(event) => setDraft({ ...draft, nom: event.target.value })}
              className={fieldClassName}
              placeholder="Djobe"
            />
          </Field>
          <Field label="Adresse e-mail" htmlFor="user-email" className="sm:col-span-2">
            <input
              id="user-email"
              type="email"
              value={draft.email}
              onChange={(event) => setDraft({ ...draft, email: event.target.value })}
              className={fieldClassName}
              placeholder="prenom@cefisi.com"
            />
          </Field>
          <Field label="Rôle" htmlFor="user-role" hint={roleDescriptions[draft.role]}>
            <select
              id="user-role"
              value={draft.role}
              onChange={(event) => setDraft({ ...draft, role: event.target.value as Role })}
              className={fieldClassName}
            >
              {roles.map((role) => (
                <option key={role} value={role}>
                  {roleLabels[role]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Statut" htmlFor="user-statut">
            <select
              id="user-statut"
              value={draft.statut}
              onChange={(event) =>
                setDraft({ ...draft, statut: event.target.value as UserStatus })
              }
              className={fieldClassName}
            >
              <option value="actif">Actif</option>
              <option value="inactif">Désactivé</option>
              <option value="bloque">Bloqué</option>
            </select>
          </Field>
          <Field label="Téléphone" htmlFor="user-telephone">
            <input
              id="user-telephone"
              value={draft.telephone}
              onChange={(event) => setDraft({ ...draft, telephone: event.target.value })}
              className={fieldClassName}
              placeholder="06 12 34 56 78"
            />
          </Field>
          <Field label="Poste / promotion" htmlFor="user-poste">
            <input
              id="user-poste"
              value={draft.poste}
              onChange={(event) => setDraft({ ...draft, poste: event.target.value })}
              className={fieldClassName}
              placeholder="Promotion CDA 2026"
            />
          </Field>
          <Field
            label="Mot de passe"
            htmlFor="user-password"
            className="sm:col-span-2"
            hint="Démonstration uniquement : le mot de passe définitif sera géré côté serveur."
          >
            <input
              id="user-password"
              value={draft.motDePasse}
              onChange={(event) => setDraft({ ...draft, motDePasse: event.target.value })}
              className={fieldClassName}
            />
          </Field>
        </div>

        {editing ? (
          <div className="flex flex-wrap gap-4 rounded-xl bg-slate-50 p-3 text-[11px] text-brand-muted">
            <span className="inline-flex items-center gap-1.5">
              <Mail className="size-3.5" aria-hidden="true" />
              {editing.email}
            </span>
            {editing.telephone ? (
              <span className="inline-flex items-center gap-1.5">
                <Phone className="size-3.5" aria-hidden="true" />
                {editing.telephone}
              </span>
            ) : null}
            <span className="ml-auto">
              Compte créé le{' '}
              {new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' }).format(
                new Date(editing.creeLe),
              )}
            </span>
          </div>
        ) : null}
      </Modal>

      <div className="flex flex-wrap gap-2">
        {roleCounts.map((item) => (
          <Badge key={item.role} variant="muted">
            {roleLabels[item.role]} · {item.count}
          </Badge>
        ))}
      </div>
    </div>
  )
}
