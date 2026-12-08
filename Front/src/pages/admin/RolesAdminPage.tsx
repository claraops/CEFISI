import { useMemo, useState } from 'react'
import { CheckCircle2, Lock, RotateCcw, Save } from 'lucide-react'
import { useAuth } from '@/lib/auth/AuthProvider'
import { dataStore } from '@/lib/db/store'
import { useDatabase } from '@/lib/db/useDatabase'
import {
  actionLabels,
  editableRoles,
  lockedRole,
  permissionCode,
  permissionFeatures,
  visitorPermissions,
  type PermissionAction,
  type PermissionFeature,
} from '@/lib/db/permissions'
import { roleLabels, type Role } from '@/lib/db/types'
import { AdminPageHeader, Panel } from '@/components/admin/AdminUI'
import { Button } from '@/components/ui/Button'

const columns: Role[] = ['etudiant', 'enseignant', 'admin', 'super_admin']

function lettersOf(feature: PermissionFeature, granted: Set<string>) {
  return feature.actions.filter((action) => granted.has(permissionCode(feature.key, action)))
}

function ReadOnlyCell({
  feature,
  granted,
  ownOnly,
}: {
  feature: PermissionFeature
  granted: Set<string>
  ownOnly: boolean
}) {
  const letters = lettersOf(feature, granted)
  if (letters.length === 0) {
    return <span aria-label="Aucun droit">Aucun</span>
  }
  return (
    <span>
      {letters.join(' ')}
      {ownOnly ? <span className="block text-[11px] text-brand-muted">(les siens)</span> : null}
    </span>
  )
}

export function RolesAdminPage() {
  const { user } = useAuth()
  const database = useDatabase()
  const canEdit = user?.role === 'super_admin'
  const [draft, setDraft] = useState<Record<Role, string[]>>(database.droits)
  const [notice, setNotice] = useState('')

  const draftSets = useMemo(
    () =>
      Object.fromEntries(columns.map((role) => [role, new Set(draft[role])])) as Record<
        Role,
        Set<string>
      >,
    [draft],
  )
  const dirty = editableRoles.some(
    (role) =>
      [...draft[role]].sort().join() !== [...database.droits[role]].sort().join(),
  )

  function toggle(role: Role, code: string, checked: boolean) {
    setNotice('')
    setDraft((current) => {
      const next = new Set(current[role])
      if (checked) {
        next.add(code)
      } else {
        next.delete(code)
      }
      return { ...current, [role]: [...next] }
    })
  }

  function save() {
    if (!canEdit || !user) {
      return
    }
    const actor = `${user.prenom} ${user.nom}`
    for (const role of editableRoles) {
      if ([...draft[role]].sort().join() !== [...database.droits[role]].sort().join()) {
        dataStore.setRolePermissions(role, draft[role], actor, user.id)
      }
    }
    setNotice('saved')
  }

  function cancel() {
    setDraft(database.droits)
    setNotice('')
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Rôles et droits"
        description="V = voir, T = télécharger, C = créer, M = modifier, S = supprimer. Hypothèses à valider avec la cliente."
        actions={
          canEdit ? (
            <>
              <Button variant="secondary" size="sm" onClick={cancel} disabled={!dirty}>
                <RotateCcw className="size-4" aria-hidden="true" />
                Annuler
              </Button>
              <Button size="sm" onClick={save} disabled={!dirty}>
                <Save className="size-4" aria-hidden="true" />
                Enregistrer les droits
              </Button>
            </>
          ) : null
        }
      />

      {!canEdit ? (
        <div role="status" className="alert alert-info alert-soft text-xs">
          <Lock className="size-4 shrink-0" aria-hidden="true" />
          <span>
            Lecture seule : seul le super administrateur peut modifier les droits des rôles.
          </span>
        </div>
      ) : null}

      {notice === 'saved' ? (
        <div role="status" className="alert alert-success alert-soft text-xs">
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Droits enregistrés</p>
            <p>
              Les modifications sont appliquées immédiatement. Le contrôle d’accès est vérifié côté
              serveur à chaque requête.
            </p>
          </div>
        </div>
      ) : null}

      <Panel className="p-0 md:p-0">
        <div className="overflow-x-auto">
          <table className="table min-w-[44rem] text-[13px]">
            <caption className="sr-only">Droits de chaque rôle par fonctionnalité</caption>
            <thead>
              <tr className="bg-base-200">
                <th scope="col">Fonctionnalité</th>
                <th scope="col">Visiteur</th>
                {columns.map((role) => (
                  <th scope="col" key={role}>
                    {roleLabels[role]}
                    {role === lockedRole ? (
                      <Lock className="ml-1 inline size-3" aria-label="Verrouillé" />
                    ) : null}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {permissionFeatures.map((feature) => (
                <tr key={feature.key}>
                  <th scope="row" className="font-medium">
                    {feature.label}
                  </th>
                  <td>
                    <ReadOnlyCell
                      feature={feature}
                      granted={new Set(visitorPermissions)}
                      ownOnly={false}
                    />
                  </td>
                  {columns.map((role) => {
                    const ownOnly = feature.ownOnly?.includes(role) ?? false
                    const editable = canEdit && role !== lockedRole
                    if (!editable) {
                      return (
                        <td key={role}>
                          <ReadOnlyCell
                            feature={feature}
                            granted={draftSets[role]}
                            ownOnly={ownOnly}
                          />
                        </td>
                      )
                    }
                    return (
                      <td key={role}>
                        <div className="flex flex-wrap gap-x-3 gap-y-1">
                          {feature.actions.map((action: PermissionAction) => {
                            const code = permissionCode(feature.key, action)
                            const id = `perm-${role}-${feature.key}-${action}`
                            return (
                              <label
                                key={action}
                                htmlFor={id}
                                className="flex min-h-6 cursor-pointer items-center gap-1"
                              >
                                <input
                                  id={id}
                                  type="checkbox"
                                  className="checkbox checkbox-primary checkbox-xs"
                                  checked={draftSets[role].has(code)}
                                  onChange={(event) => toggle(role, code, event.target.checked)}
                                  aria-label={`${roleLabels[role]}, ${feature.label} : ${actionLabels[action]}`}
                                />
                                <span aria-hidden="true">{action}</span>
                              </label>
                            )
                          })}
                        </div>
                        {ownOnly ? (
                          <span className="block text-[11px] text-brand-muted">(les siens)</span>
                        ) : null}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <p className="text-xs leading-5 text-brand-muted">
        Le rôle super administrateur est verrouillé : il garde tous les droits. La colonne visiteur
        n’est pas un rôle de compte et n’est pas modifiable. « Les siens » signifie que
        l’enseignant n’agit que sur ses propres éléments.
      </p>
    </div>
  )
}
