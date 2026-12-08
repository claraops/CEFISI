import { useCallback, useEffect, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  FileUp,
  Link2,
  LockKeyhole,
  Plus,
  Save,
  ShieldAlert,
  Trash2,
  Handshake,
  TrendingUp,
  Unlock,
} from 'lucide-react'
import { api, ApiError } from '@/lib/api'
import {
  MAX_KEY_FIGURES,
  MAX_PARTNERS,
  parsePartners,
  type PartnerEntry,
  changedKeys,
  parseFigures,
  validateSetting,
  type ApiSetting,
  type ApiSettings,
  type BlockedLogin,
  type KeyFigure,
} from '@/lib/settings'
import { formatDateTime } from '@/lib/format'
import {
  AdminPageHeader,
  EmptyState,
  Field,
  Panel,
  fieldClassName,
} from '@/components/admin/AdminUI'
import { Button } from '@/components/ui/Button'

const labels: Record<string, { label: string; hint?: string }> = {
  'site.application-url': { label: 'Lien Candidater', hint: 'Doit commencer par https://' },
  'site.info-meeting-url': {
    label: 'Lien de la réunion d’information',
    hint: 'Doit commencer par https://',
  },
  'login.max-failures': {
    label: 'Échecs avant blocage',
    hint: 'Nombre de mots de passe erronés tolérés.',
  },
  'login.failure-window-minutes': {
    label: 'Fenêtre de comptage (minutes)',
    hint: 'Les échecs plus anciens sont oubliés.',
  },
  'login.lockout-minutes': {
    label: 'Durée du blocage (minutes)',
    hint: 'Un administrateur peut débloquer avant.',
  },
  'upload.max-file-size-mb': { label: 'Taille maximale d’un fichier (Mo)' },
}

function describe(error: unknown) {
  if (error instanceof ApiError && error.status === 400) {
    return error.message
  }
  return 'Enregistrement impossible pour le moment. Réessayez dans un instant.'
}

function Skeleton() {
  return (
    <div className="grid gap-5 xl:grid-cols-2" role="status" aria-label="Chargement des paramètres">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col gap-3 rounded border border-brand-line bg-white p-5"
        >
          <div className="skeleton h-5 w-1/3" />
          <div className="skeleton h-10 w-full" />
          <div className="skeleton h-10 w-full" />
        </div>
      ))}
    </div>
  )
}

export function SecuritySettingsPage() {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [loadError, setLoadError] = useState('')
  const [data, setData] = useState<ApiSettings | null>(null)
  const [draft, setDraft] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState<'saved' | 'error' | null>(null)
  const [blocked, setBlocked] = useState<BlockedLogin[]>([])
  const [unlocking, setUnlocking] = useState<number | null>(null)

  const load = useCallback(async () => {
    setStatus('loading')
    try {
      const [settings, blockedLogins] = await Promise.all([
        api.get<ApiSettings>('/admin/settings'),
        api.get<BlockedLogin[]>('/admin/security/blocked-logins'),
      ])
      setData(settings)
      setDraft(Object.fromEntries(settings.settings.map((s) => [s.key, s.value])))
      setBlocked(blockedLogins)
      setStatus('ready')
    } catch {
      setLoadError('Impossible de charger les paramètres. Vérifiez votre connexion et réessayez.')
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const settings = data?.settings ?? []
  const byKey = (key: string) => settings.find((s) => s.key === key)
  const dirty = changedKeys(settings, draft)

  function set(key: string, value: string) {
    setDraft((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: '' }))
    setNotice(null)
  }

  async function save() {
    if (saving || dirty.length === 0) {
      return
    }
    const clientErrors: Record<string, string> = {}
    for (const setting of dirty) {
      const message = validateSetting(setting, draft[setting.key])
      if (message) {
        clientErrors[setting.key] = message
      }
    }
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors)
      setNotice('error')
      return
    }

    setSaving(true)
    const serverErrors: Record<string, string> = {}
    for (const setting of dirty) {
      try {
        await api.put(`/admin/settings/${setting.key}`, { value: draft[setting.key].trim() })
      } catch (error) {
        serverErrors[setting.key] = describe(error)
      }
    }
    setSaving(false)
    if (Object.keys(serverErrors).length > 0) {
      setErrors(serverErrors)
      setNotice('error')
    } else {
      setErrors({})
      setNotice('saved')
    }
    const refreshed = await api.get<ApiSettings>('/admin/settings').catch(() => null)
    if (refreshed) {
      setData(refreshed)
      setDraft((current) => {
        const next = { ...current }
        for (const s of refreshed.settings) {
          if (!serverErrors[s.key]) {
            next[s.key] = s.value
          }
        }
        return next
      })
    }
  }

  async function unlock(userId: number) {
    setUnlocking(userId)
    try {
      await api.post(`/admin/users/${userId}/unlock`)
      setBlocked(await api.get<BlockedLogin[]>('/admin/security/blocked-logins'))
    } finally {
      setUnlocking(null)
    }
  }

  function textField(key: string, type: 'text' | 'number' = 'text') {
    const setting = byKey(key) as ApiSetting
    const meta = labels[key]
    const id = `setting-${key}`
    return (
      <Field key={key} label={meta.label} htmlFor={id} hint={meta.hint}>
        <input
          id={id}
          type={type}
          inputMode={type === 'number' ? 'numeric' : undefined}
          min={setting.min ?? undefined}
          max={setting.max ?? undefined}
          value={draft[key] ?? ''}
          onChange={(event) => set(key, event.target.value)}
          aria-invalid={Boolean(errors[key])}
          className={fieldClassName}
        />
        {errors[key] ? (
          <p role="alert" className="text-[11px] font-medium text-error">
            {errors[key]}
          </p>
        ) : null}
      </Field>
    )
  }

  const figures: KeyFigure[] = parseFigures(draft['site.key-figures'] ?? '[]')
  function setFigures(next: KeyFigure[]) {
    set('site.key-figures', JSON.stringify(next))
  }

  const partners: PartnerEntry[] = parsePartners(draft['site.partners'] ?? '[]')
  function setPartners(next: PartnerEntry[]) {
    set('site.partners', JSON.stringify(next))
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Paramètres et sécurité"
        description="Liens, chiffres clés, politique de blocage et dépôt de fichiers. Les changements s’appliquent sans redéploiement."
        actions={
          status === 'ready' ? (
            <Button size="sm" onClick={save} disabled={dirty.length === 0 || saving}>
              <Save className="size-4" aria-hidden="true" />
              {saving ? 'Enregistrement' : 'Enregistrer'}
            </Button>
          ) : null
        }
      />

      {notice === 'saved' ? (
        <div role="status" className="alert alert-success alert-soft text-xs">
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          <span>
            Paramètres enregistrés. Le nouveau seuil de blocage s’applique dès la prochaine
            tentative de connexion.
          </span>
        </div>
      ) : null}
      {notice === 'error' ? (
        <div role="alert" className="alert alert-error alert-soft text-xs">
          <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
          <span>Certains paramètres n’ont pas été enregistrés. Corrigez les champs signalés.</span>
        </div>
      ) : null}

      {status === 'loading' ? <Skeleton /> : null}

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

      {status === 'ready' && data ? (
        <>
          <div className="grid gap-5 xl:grid-cols-2 xl:items-start">
            <Panel
              title="Liens"
              description="Boutons Candidater et réunion d’information du site public."
              actions={<Link2 className="size-4 text-primary" aria-hidden="true" />}
            >
              {textField('site.application-url')}
              {textField('site.info-meeting-url')}
            </Panel>

            <Panel
              title="Sécurité de la connexion"
              description="Politique de blocage des comptes après des échecs répétés."
              actions={<LockKeyhole className="size-4 text-primary" aria-hidden="true" />}
            >
              <div className="grid gap-4 sm:grid-cols-3">
                {textField('login.max-failures', 'number')}
                {textField('login.failure-window-minutes', 'number')}
                {textField('login.lockout-minutes', 'number')}
              </div>
            </Panel>

            <Panel
              title="Dépôt de fichiers"
              description={`Plafond technique du serveur : ${data.uploadCeilingMb} Mo.`}
              actions={<FileUp className="size-4 text-primary" aria-hidden="true" />}
            >
              {textField('upload.max-file-size-mb', 'number')}
            </Panel>

            <Panel
              title="Chiffres clés"
              description={`Affichés sur l’accueil, ${MAX_KEY_FIGURES} au maximum.`}
              actions={<TrendingUp className="size-4 text-primary" aria-hidden="true" />}
            >
              <div className="flex flex-col gap-4">
                {figures.map((figure, index) => (
                  <fieldset
                    key={index}
                    className="grid gap-2 rounded border border-brand-line p-3 sm:grid-cols-[7rem_1fr]"
                  >
                    <legend className="px-1 text-[11px] font-medium text-brand-muted">
                      Chiffre {index + 1}
                    </legend>
                    {(['value', 'label', 'detail'] as const).map((field) => (
                      <input
                        key={field}
                        aria-label={`Chiffre ${index + 1}, ${field === 'value' ? 'valeur' : field === 'label' ? 'libellé' : 'détail'}`}
                        placeholder={
                          field === 'value' ? 'Valeur' : field === 'label' ? 'Libellé' : 'Détail'
                        }
                        value={figure[field]}
                        onChange={(event) =>
                          setFigures(
                            figures.map((item, i) =>
                              i === index ? { ...item, [field]: event.target.value } : item,
                            ),
                          )
                        }
                        className={`${fieldClassName} ${field === 'detail' ? 'sm:col-start-2' : ''}`}
                      />
                    ))}
                    <Button
                      variant="secondary"
                      size="sm"
                      className="w-fit sm:col-start-2"
                      onClick={() => setFigures(figures.filter((_, i) => i !== index))}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                      Retirer
                    </Button>
                  </fieldset>
                ))}
                {errors['site.key-figures'] ? (
                  <p role="alert" className="text-[11px] font-medium text-error">
                    {errors['site.key-figures']}
                  </p>
                ) : null}
                <Button
                  variant="secondary"
                  size="sm"
                  className="w-fit"
                  disabled={figures.length >= MAX_KEY_FIGURES}
                  onClick={() => setFigures([...figures, { value: '', label: '', detail: '' }])}
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Ajouter un chiffre
                </Button>
              </div>
            </Panel>
          </div>

          <Panel
            title="Partenaires"
            description={`Logos affichés sur l’accueil, ${MAX_PARTNERS} au maximum. Logo : une clé d’image (franceTravail, regionIleDeFrance, afmTelethon, yogosha) ou une URL https.`}
            actions={<Handshake className="size-4 text-primary" aria-hidden="true" />}
          >
            <div className="flex flex-col gap-4">
              {partners.map((partner, index) => (
                <fieldset
                  key={index}
                  className="grid gap-2 rounded border border-brand-line p-3 sm:grid-cols-2"
                >
                  <legend className="px-1 text-[11px] font-medium text-brand-muted">
                    Partenaire {index + 1}
                  </legend>
                  {(['name', 'logo'] as const).map((field) => (
                    <input
                      key={field}
                      aria-label={`Partenaire ${index + 1}, ${field === 'name' ? 'nom' : 'logo'}`}
                      placeholder={field === 'name' ? 'Nom' : 'Logo'}
                      value={partner[field]}
                      onChange={(event) =>
                        setPartners(
                          partners.map((item, i) =>
                            i === index ? { ...item, [field]: event.target.value } : item,
                          ),
                        )
                      }
                      className={fieldClassName}
                    />
                  ))}
                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-fit"
                    onClick={() => setPartners(partners.filter((_, i) => i !== index))}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    Retirer
                  </Button>
                </fieldset>
              ))}
              {errors['site.partners'] ? (
                <p role="alert" className="text-[11px] font-medium text-error">
                  {errors['site.partners']}
                </p>
              ) : null}
              <Button
                variant="secondary"
                size="sm"
                className="w-fit"
                disabled={partners.length >= MAX_PARTNERS}
                onClick={() => setPartners([...partners, { name: '', logo: '' }])}
              >
                <Plus className="size-4" aria-hidden="true" />
                Ajouter un partenaire
              </Button>
            </div>
          </Panel>

          <Panel
            title="Comptes bloqués"
            description="Comptes verrouillés en ce moment après trop d’échecs, avec l’adresse IP de la dernière tentative."
            actions={<ShieldAlert className="size-4 text-primary" aria-hidden="true" />}
          >
            {blocked.length === 0 ? (
              <EmptyState
                icon={<Unlock className="size-5" aria-hidden="true" />}
                title="Aucun compte bloqué"
                description="Un compte apparaît ici dès qu’il dépasse le nombre d’échecs autorisé."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="table min-w-[36rem] text-[13px]">
                  <thead>
                    <tr className="bg-base-200">
                      <th scope="col">Compte</th>
                      <th scope="col">Adresse IP</th>
                      <th scope="col">Bloqué le</th>
                      <th scope="col">Jusqu’au</th>
                      <th scope="col">
                        <span className="sr-only">Action</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {blocked.map((item) => (
                      <tr key={item.userId}>
                        <th scope="row" className="font-medium">
                          {item.username}
                        </th>
                        <td>{item.ipAddress}</td>
                        <td>{formatDateTime(item.blockedAt)}</td>
                        <td>{formatDateTime(item.blockedUntil)}</td>
                        <td className="text-right">
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={unlocking === item.userId}
                            onClick={() => void unlock(item.userId)}
                          >
                            <Unlock className="size-4" aria-hidden="true" />
                            {unlocking === item.userId ? 'Déblocage' : 'Débloquer'}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </>
      ) : null}
    </div>
  )
}
