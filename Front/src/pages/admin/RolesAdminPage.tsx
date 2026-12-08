import { useCallback, useEffect, useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, Lock, RotateCcw, Save } from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import type { ApiRoleMatrix } from '@/lib/auth/api-types'
import { useAuth } from '@/lib/auth/AuthProvider'
import {
  actionLabels,
  editableRoles,
  lockedRole,
  matrixByRole,
  permissionCode,
  permissionFeatures,
  sameSet,
  visitorPermissions,
  type PermissionAction,
  type PermissionFeature,
  type RoleColumn,
} from '@/lib/db/permissions'
import { roleLabels, type Role } from '@/lib/db/types'
import { AdminPageHeader, Panel } from '@/components/admin/AdminUI'
import { Button } from '@/components/ui/Button'

const columns: Role[] = ['etudiant', 'enseignant', 'admin', 'super_admin']

type Draft = Partial<Record<Role, string[]>>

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

function MatrixSkeleton() {
  return (
    <div className="flex flex-col gap-3" role="status" aria-label="Chargement des droits">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="skeleton h-10 w-full" />
      ))}
    </div>
  )
}

function errorText(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 403) {
      return 'Accès refusé : votre rôle ne permet pas cette action.'
    }
    if (error.status === 409) {
      return 'Les droits de ce rôle sont verrouillés.'
    }
    if (error.status === 0) {
      return 'Le serveur est injoignable. Réessayez dans un instant.'
    }
  }
  return 'Une erreur est survenue. Réessayez dans un instant.'
}

export function RolesAdminPage() {
  const { user } = useAuth()
  const canEdit = user?.role === 'super_admin'
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [loadError, setLoadError] = useState('')
  const [saved, setSaved] = useState<Partial<Record<Role, RoleColumn>>>({})
  const [draft, setDraft] = useState<Draft>({})
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [notice, setNotice] = useState(false)

  const load = useCallback(async () => {
    setStatus('loading')
    try {
      const matrix = await api.get<ApiRoleMatrix>('/admin/roles')
      const byRole = matrixByRole(matrix)
      setSaved(byRole)
      setDraft(Object.fromEntries(Object.entries(byRole).map(([role, col]) => [role, col.permissions])))
      setStatus('ready')
    } catch (error) {
      setLoadError(errorText(error))
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const draftSets = useMemo(
    () =>
      Object.fromEntries(columns.map((role) => [role, new Set(draft[role] ?? [])])) as Record<
        Role,
        Set<string>
      >,
    [draft],
  )
  const changedRoles = editableRoles.filter(
    (role) => saved[role] && !sameSet(draft[role] ?? [], saved[role]!.permissions),
  )
  const dirty = changedRoles.length > 0

  function toggle(role: Role, code: string, checked: boolean) {
    setNotice(false)
    setSaveError('')
    setDraft((current) => {
      const next = new Set(current[role] ?? [])
      if (checked) {
        next.add(code)
      } else {
        next.delete(code)
      }
      return { ...current, [role]: [...next] }
    })
  }

  async function save() {
    if (!canEdit || saving) {
      return
    }
    setSaving(true)
    setSaveError('')
    try {
      for (const role of changedRoles) {
        await api.put(`/admin/roles/${saved[role]!.id}/permissions`, {
          permissions: draft[role] ?? [],
        })
      }
      await load()
      setNotice(true)
    } catch (error) {
      setSaveError(errorText(error))
    } finally {
      setSaving(false)
    }
  }

  function cancel() {
    setDraft(
      Object.fromEntries(Object.entries(saved).map(([role, col]) => [role, col.permissions])),
    )
    setNotice(false)
    setSaveError('')
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Rôles et droits"
        description="V = voir, T = télécharger, C = créer, M = modifier, S = supprimer. Hypothèses à valider avec la cliente."
        actions={
          canEdit && status === 'ready' ? (
            <>
              <Button variant="secondary" size="sm" onClick={cancel} disabled={!dirty || saving}>
                <RotateCcw className="size-4" aria-hidden="true" />
                Annuler
              </Button>
              <Button size="sm" onClick={save} disabled={!dirty || saving}>
                <Save className="size-4" aria-hidden="true" />
                {saving ? 'Enregistrement' : 'Enregistrer les droits'}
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

      {notice ? (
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

      {saveError ? (
        <div role="alert" className="alert alert-error alert-soft text-xs">
          <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
          <span>{saveError}</span>
        </div>
      ) : null}

      {status === 'loading' ? <MatrixSkeleton /> : null}

      {status === 'error' ? (
        <div role="alert" className="alert alert-error alert-soft items-start text-xs">
          <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
          <div className="flex flex-col gap-2">
            <span>{loadError}</span>
            <div>
              <Button variant="secondary" size="sm" onClick={() => void load()}>
                Réessayer
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {status === 'ready' ? (
        <>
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
                        const editable = canEdit && role !== lockedRole && saved[role]?.editable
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
                                      disabled={saving}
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
            Le rôle super administrateur est verrouillé : il garde tous les droits. La colonne
            visiteur n’est pas un rôle de compte et n’est pas modifiable. « Les siens » signifie que
            l’enseignant n’agit que sur ses propres éléments.
          </p>
        </>
      ) : null}
    </div>
  )
}
