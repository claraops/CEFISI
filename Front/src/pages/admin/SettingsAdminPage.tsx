import { useState } from 'react'
import { CheckCircle2, Globe2, MapPin, Megaphone, Save, Share2, Wrench } from 'lucide-react'
import {
  AdminPageHeader,
  Field,
  Panel,
  Toggle,
  fieldClassName,
  textareaClassName,
} from '@/components/admin/AdminUI'
import { AsyncBoundary } from '@/components/ui/AsyncBoundary'
import { api } from '@/lib/api'
import { resetPublicSettingsCache } from '@/lib/publicSettings'
import { changedKeys, validateSetting, type ApiSetting, type ApiSettings } from '@/lib/settings'
import { useAsync } from '@/lib/useAsync'
import { useMutation } from '@/lib/useMutation'

/** Champs du formulaire et clé de réglage serveur correspondante. */
const keys = {
  nomSite: 'site.name',
  accroche: 'site.tagline',
  linkedinUrl: 'site.linkedin-url',
  candidatureUrl: 'site.application-url',
  infoMeetingUrl: 'site.info-meeting-url',
  email: 'site.email',
  telephone: 'site.phone',
  whatsapp: 'site.whatsapp',
  adresse: 'site.address',
  latitude: 'site.latitude',
  longitude: 'site.longitude',
  annonceActive: 'site.banner-active',
  annonceTexte: 'site.banner-text',
  maintenance: 'site.maintenance',
} as const

type Draft = Record<string, string>

function Skeleton() {
  return (
    <div className="grid gap-5 xl:grid-cols-2" aria-busy="true" aria-label="Chargement des paramètres">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="skeleton h-56" />
      ))}
    </div>
  )
}

export function SettingsAdminPage() {
  const state = useAsync(() => api.get<ApiSettings>('/admin/settings'))
  const [notice, setNotice] = useState('')

  return (
    <div className="flex flex-col gap-6">
      <AsyncBoundary state={state} skeleton={<Skeleton />} errorMessage="Impossible de charger les paramètres du site.">
        {(data) => (
          <SettingsForm
            settings={data.settings}
            notice={notice}
            onSaved={(message) => {
              setNotice(message)
              state.retry()
            }}
          />
        )}
      </AsyncBoundary>
    </div>
  )
}

function SettingsForm({
  settings,
  notice,
  onSaved,
}: {
  settings: ApiSetting[]
  notice: string
  onSaved: (message: string) => void
}) {
  const [draft, setDraft] = useState<Draft>(() => Object.fromEntries(settings.map((s) => [s.key, s.value])))
  const [problems, setProblems] = useState<string[]>([])

  const value = (key: string) => draft[key] ?? ''
  const set = (key: string, next: string) => setDraft((current) => ({ ...current, [key]: next }))
  const text = (field: keyof typeof keys) => ({
    value: value(keys[field]),
    onChange: (event: { target: { value: string } }) => set(keys[field], event.target.value),
    className: fieldClassName,
  })
  const flag = (field: keyof typeof keys) => value(keys[field]) === 'true'

  const save = useMutation(async () => {
    const changed = changedKeys(settings, draft)
    const found = changed.flatMap((setting) => {
      const error = validateSetting(setting, draft[setting.key])
      return error ? [`${setting.key} : ${error}`] : []
    })
    setProblems(found)
    if (found.length > 0) return false
    for (const setting of changed) {
      await api.put(`/admin/settings/${setting.key}`, { value: draft[setting.key].trim() })
    }
    resetPublicSettingsCache()
    onSaved(
      changed.length === 0
        ? 'Aucune modification à enregistrer.'
        : 'Les paramètres ont été enregistrés et sont appliqués sur le site public.',
    )
    return true
  })

  return (
    <>
      <AdminPageHeader
        title="Configuration du site"
        description="Coordonnées, annonces et paramètres généraux utilisés par le site public."
        actions={
          <button type="button" className="btn btn-primary btn-sm" onClick={() => save.run()} disabled={save.saving}>
            {save.saving ? <span className="loading loading-spinner loading-sm" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
            Enregistrer
          </button>
        }
      />

      {notice ? (
        <p role="status" className="alert alert-info alert-soft py-2 text-sm">
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          {notice}
        </p>
      ) : null}
      {save.error ? <p role="alert" className="alert alert-error alert-soft py-2 text-sm">{save.error}</p> : null}
      {problems.length > 0 ? (
        <div role="alert" className="alert alert-error alert-soft items-start text-sm">
          <ul className="list-disc pl-4">
            {problems.map((problem) => (
              <li key={problem}>{problem}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-2 xl:items-start">
        <Panel
          title="Identité du site"
          description="Nom, accroche et liens de candidature."
          actions={<Globe2 className="size-4 text-primary" aria-hidden="true" />}
        >
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Field label="Nom du site" htmlFor="settings-site">
              <input id="settings-site" maxLength={100} {...text('nomSite')} />
            </Field>
            <Field label="Lien LinkedIn" htmlFor="settings-linkedin">
              <input id="settings-linkedin" {...text('linkedinUrl')} />
            </Field>
            <Field label="Accroche" htmlFor="settings-accroche" className="sm:col-span-2">
              <input id="settings-accroche" maxLength={200} {...text('accroche')} />
            </Field>
            <Field label="Lien de candidature" htmlFor="settings-candidature" className="sm:col-span-2">
              <input id="settings-candidature" {...text('candidatureUrl')} />
            </Field>
            <Field label="Lien réunion d’information" htmlFor="settings-meeting" className="sm:col-span-2">
              <input id="settings-meeting" {...text('infoMeetingUrl')} />
            </Field>
          </div>
        </Panel>

        <Panel
          title="Coordonnées"
          description="Utilisées sur la page Contact, l’en-tête et le pied de page."
          actions={<Share2 className="size-4 text-primary" aria-hidden="true" />}
        >
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Field label="Adresse e-mail" htmlFor="settings-email" className="sm:col-span-2">
              <input id="settings-email" type="email" maxLength={150} {...text('email')} />
            </Field>
            <Field label="Téléphone" htmlFor="settings-phone">
              <input id="settings-phone" maxLength={30} {...text('telephone')} />
            </Field>
            <Field label="WhatsApp" htmlFor="settings-whatsapp">
              <input id="settings-whatsapp" maxLength={30} {...text('whatsapp')} />
            </Field>
            <Field label="Adresse postale" htmlFor="settings-address" className="sm:col-span-2">
              <input id="settings-address" maxLength={200} {...text('adresse')} />
            </Field>
          </div>
        </Panel>

        <Panel
          title="Localisation de la carte"
          description="Coordonnées utilisées par la carte de la page Contact."
          actions={<MapPin className="size-4 text-primary" aria-hidden="true" />}
        >
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Field label="Latitude" htmlFor="settings-latitude">
              <input id="settings-latitude" type="number" step="0.0000001" {...text('latitude')} />
            </Field>
            <Field label="Longitude" htmlFor="settings-longitude">
              <input id="settings-longitude" type="number" step="0.0000001" {...text('longitude')} />
            </Field>
          </div>
          <p className="text-xs text-base-content/70">
            La carte OpenStreetMap et les liens d’itinéraire sont générés à partir de ces coordonnées et de l’adresse postale.
          </p>
        </Panel>

        <Panel
          title="Bandeau d’annonce"
          description="Message affiché en haut du site public."
          actions={<Megaphone className="size-4 text-base-content/60" aria-hidden="true" />}
        >
          <label className="label cursor-pointer justify-start gap-3 whitespace-normal text-base-content">
            <Toggle checked={flag('annonceActive')} onChange={(next) => set(keys.annonceActive, String(next))} label="Afficher le bandeau d’annonce" />
            Afficher le bandeau sur toutes les pages publiques
          </label>
          <Field label="Texte de l’annonce" htmlFor="settings-annonce">
            <textarea
              id="settings-annonce"
              maxLength={250}
              value={value(keys.annonceTexte)}
              onChange={(event) => set(keys.annonceTexte, event.target.value)}
              className={textareaClassName}
              placeholder="Rentrées 2026 ouvertes, Réunion d’information…"
            />
          </Field>
        </Panel>

        <Panel
          title="Maintenance"
          description="Prépare le mode maintenance du site public."
          actions={<Wrench className="size-4 text-base-content/60" aria-hidden="true" />}
        >
          <label className="label cursor-pointer justify-start gap-3 whitespace-normal text-base-content">
            <Toggle checked={flag('maintenance')} onChange={(next) => set(keys.maintenance, String(next))} label="Activer le mode maintenance" />
            Mode maintenance
          </label>
          <p className="text-xs text-base-content/70">
            L’indicateur est enregistré ; son effet sur le site public sera branché lors de la mise en production.
          </p>
        </Panel>
      </div>

      <div className="sticky bottom-4 flex justify-end">
        <button type="button" className="btn btn-primary" onClick={() => save.run()} disabled={save.saving}>
          {save.saving ? <span className="loading loading-spinner loading-sm" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
          Enregistrer les paramètres
        </button>
      </div>
    </>
  )
}
