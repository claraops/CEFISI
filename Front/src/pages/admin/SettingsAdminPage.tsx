import { useState } from 'react'
import {
  AlertOctagon,
  CheckCircle2,
  Globe2,
  MapPin,
  Megaphone,
  RotateCcw,
  Save,
  Share2,
  Wrench,
} from 'lucide-react'
import { useAuth } from '@/lib/auth/AuthProvider'
import { dataStore } from '@/lib/db/store'
import { useDatabase } from '@/lib/db/useDatabase'
import type { Parametres } from '@/lib/db/types'
import { formatDateTime } from '@/lib/format'
import {
  AdminPageHeader,
  Field,
  Panel,
  Toggle,
  fieldClassName,
  textareaClassName,
} from '@/components/admin/AdminUI'
import { Button } from '@/components/ui/Button'

export function SettingsAdminPage() {
  const { user } = useAuth()
  const database = useDatabase()
  const [draft, setDraft] = useState<Parametres>(database.parametres)
  const [notice, setNotice] = useState('')

  const actorName = user ? `${user.prenom} ${user.nom}` : 'Administrateur'

  function update<K extends keyof Parametres>(key: K, value: Parametres[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  function save() {
    if (draft.nomSite.trim() === '' || draft.email.trim() === '') {
      setNotice('Le nom du site et l’adresse e-mail sont obligatoires.')
      return
    }

    dataStore.updateParametres({
      nomSite: draft.nomSite.trim(),
      accroche: draft.accroche.trim(),
      email: draft.email.trim(),
      telephone: draft.telephone.trim(),
      whatsapp: draft.whatsapp.trim(),
      adresse: draft.adresse.trim(),
      latitude: Number(draft.latitude),
      longitude: Number(draft.longitude),
      candidatureUrl: draft.candidatureUrl.trim(),
      infoMeetingUrl: draft.infoMeetingUrl.trim(),
      linkedinUrl: draft.linkedinUrl.trim(),
      annonceActive: draft.annonceActive,
      annonceTexte: draft.annonceTexte.trim(),
      maintenance: draft.maintenance,
    })
    dataStore.addJournal({
      type: 'systeme',
      action: 'Mise à jour des paramètres',
      cible: 'Configuration du site',
      acteurId: user?.id,
      acteurNom: actorName,
      statut: 'succes',
    })
    setNotice('Les paramètres ont été enregistrés et sont appliqués sur le site public.')
  }

  function resetDatabase() {
    if (
      !window.confirm(
        'Réinitialiser toutes les données de démonstration (documents, messages, comptes, contenus) ? Cette action est irréversible.',
      )
    ) {
      return
    }

    dataStore.reset()
    setDraft(dataStore.getSnapshot().parametres)
    setNotice('Les données de démonstration ont été réinitialisées.')
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow="Paramètres"
        title="Configuration du site"
        description="Coordonnées, annonces et paramètres généraux utilisés par le site public."
        actions={
          <Button size="sm" onClick={save}>
            <Save className="size-4" aria-hidden="true" />
            Enregistrer
          </Button>
        }
      />

      {notice ? (
        <div className="flex items-start gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-xs leading-5 text-teal-900">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-2 xl:items-start">
        <Panel
          title="Identité du site"
          description="Nom, accroche et liens de candidature."
          actions={<Globe2 className="size-4 text-sky-600" aria-hidden="true" />}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nom du site" htmlFor="settings-site">
              <input
                id="settings-site"
                value={draft.nomSite}
                onChange={(event) => update('nomSite', event.target.value)}
                className={fieldClassName}
              />
            </Field>
            <Field label="Lien LinkedIn" htmlFor="settings-linkedin">
              <input
                id="settings-linkedin"
                value={draft.linkedinUrl}
                onChange={(event) => update('linkedinUrl', event.target.value)}
                className={fieldClassName}
              />
            </Field>
            <Field label="Accroche" htmlFor="settings-accroche" className="sm:col-span-2">
              <input
                id="settings-accroche"
                value={draft.accroche}
                onChange={(event) => update('accroche', event.target.value)}
                className={fieldClassName}
              />
            </Field>
            <Field label="Lien de candidature" htmlFor="settings-candidature" className="sm:col-span-2">
              <input
                id="settings-candidature"
                value={draft.candidatureUrl}
                onChange={(event) => update('candidatureUrl', event.target.value)}
                className={fieldClassName}
              />
            </Field>
            <Field label="Lien réunion d’information" htmlFor="settings-meeting" className="sm:col-span-2">
              <input
                id="settings-meeting"
                value={draft.infoMeetingUrl}
                onChange={(event) => update('infoMeetingUrl', event.target.value)}
                className={fieldClassName}
              />
            </Field>
          </div>
        </Panel>

        <Panel
          title="Coordonnées"
          description="Utilisées sur la page Contact, l’en-tête et le pied de page."
          actions={<Share2 className="size-4 text-teal-600" aria-hidden="true" />}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Adresse e-mail" htmlFor="settings-email" className="sm:col-span-2">
              <input
                id="settings-email"
                type="email"
                value={draft.email}
                onChange={(event) => update('email', event.target.value)}
                className={fieldClassName}
              />
            </Field>
            <Field label="Téléphone" htmlFor="settings-phone">
              <input
                id="settings-phone"
                value={draft.telephone}
                onChange={(event) => update('telephone', event.target.value)}
                className={fieldClassName}
              />
            </Field>
            <Field label="WhatsApp" htmlFor="settings-whatsapp">
              <input
                id="settings-whatsapp"
                value={draft.whatsapp}
                onChange={(event) => update('whatsapp', event.target.value)}
                className={fieldClassName}
              />
            </Field>
            <Field label="Adresse postale" htmlFor="settings-address" className="sm:col-span-2">
              <input
                id="settings-address"
                value={draft.adresse}
                onChange={(event) => update('adresse', event.target.value)}
                className={fieldClassName}
              />
            </Field>
          </div>
        </Panel>

        <Panel
          title="Localisation de la carte"
          description="Coordonnées utilisées par la carte interactive de la page Contact."
          actions={<MapPin className="size-4 text-sky-600" aria-hidden="true" />}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Latitude" htmlFor="settings-latitude">
              <input
                id="settings-latitude"
                type="number"
                step="0.0000001"
                value={draft.latitude}
                onChange={(event) => update('latitude', Number(event.target.value))}
                className={fieldClassName}
              />
            </Field>
            <Field label="Longitude" htmlFor="settings-longitude">
              <input
                id="settings-longitude"
                type="number"
                step="0.0000001"
                value={draft.longitude}
                onChange={(event) => update('longitude', Number(event.target.value))}
                className={fieldClassName}
              />
            </Field>
          </div>
          <p className="rounded-xl bg-slate-50 p-3 text-[11px] leading-5 text-brand-muted">
            La carte OpenStreetMap et les liens d’itinéraire sont générés automatiquement à partir de
            ces coordonnées et de l’adresse postale.
          </p>
        </Panel>

        <Panel
          title="Bandeau d’annonce"
          description="Message affiché en haut du site public."
          actions={<Megaphone className="size-4 text-amber-600" aria-hidden="true" />}
        >
          <div className="flex items-center justify-between rounded-xl border border-brand-line bg-white px-3 py-2.5">
            <div>
              <p className="text-xs font-bold text-ink">Afficher le bandeau</p>
              <p className="text-[11px] text-brand-muted">Visible sur toutes les pages publiques</p>
            </div>
            <Toggle
              checked={draft.annonceActive}
              onChange={(next) => update('annonceActive', next)}
              label="Afficher le bandeau d’annonce"
            />
          </div>
          <Field label="Texte de l’annonce" htmlFor="settings-annonce">
            <textarea
              id="settings-annonce"
              value={draft.annonceTexte}
              onChange={(event) => update('annonceTexte', event.target.value)}
              className={textareaClassName}
              placeholder="Rentrées 2026 ouvertes · Réunion d’information…"
            />
          </Field>
        </Panel>

        <Panel
          title="Maintenance"
          description="Prépare le mode maintenance du site public."
          actions={<Wrench className="size-4 text-violet-600" aria-hidden="true" />}
        >
          <div className="flex items-center justify-between rounded-xl border border-brand-line bg-white px-3 py-2.5">
            <div>
              <p className="text-xs font-bold text-ink">Mode maintenance</p>
              <p className="text-[11px] text-brand-muted">
                À brancher sur la couche serveur lors de la mise en production.
              </p>
            </div>
            <Toggle
              checked={draft.maintenance}
              onChange={(next) => update('maintenance', next)}
              label="Activer le mode maintenance"
            />
          </div>
          <p className="text-[11px] leading-5 text-brand-muted">
            Dernière mise à jour : {formatDateTime(database.parametres.updatedAt)}
          </p>
        </Panel>

        <Panel
          title="Zone sensible"
          description="Réinitialisation complète des données de démonstration."
          className="border-rose-200"
          actions={<AlertOctagon className="size-4 text-rose-600" aria-hidden="true" />}
        >
          <p className="text-sm leading-6 text-brand-muted">
            Cette action restaure les contenus, documents, messages et comptes d’origine. Toutes les
            modifications locales seront perdues.
          </p>
          <Button variant="secondary" size="sm" className="w-fit border-rose-200 text-rose-700" onClick={resetDatabase}>
            <RotateCcw className="size-4" aria-hidden="true" />
            Réinitialiser les données de démonstration
          </Button>
        </Panel>
      </div>

      <div className="sticky bottom-4 flex justify-end">
        <Button onClick={save}>
          <Save className="size-4" aria-hidden="true" />
          Enregistrer les paramètres
        </Button>
      </div>
    </div>
  )
}
