import { useState } from 'react'
import { CalendarDays, ExternalLink, Layers, Pencil, Plus, Star, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/lib/auth/AuthProvider'
import { dataStore } from '@/lib/db/store'
import { useDatabase } from '@/lib/db/useDatabase'
import type { FormationRecord, SessionMode, SessionRecord, SessionStatus } from '@/lib/db/types'
import { formatDate, slugify } from '@/lib/format'
import {
  AdminPageHeader,
  EmptyState,
  Field,
  Modal,
  Panel,
  Toggle,
  fieldClassName,
  textareaClassName,
} from '@/components/admin/AdminUI'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'

const accents: Record<FormationRecord['coverAccent'], string> = {
  sky: 'bg-primary',
  teal: 'bg-sky-deep',
  amber: 'bg-ink-3',
  violet: 'bg-slate-600',
}

const sessionStatusStyles: Record<SessionStatus, { label: string; className: string }> = {
  ouverte: { label: 'Ouverte', className: 'bg-primary text-white' },
  complete: {
    label: 'Complète',
    className: 'border border-brand-line bg-slate-100 text-slate-600',
  },
  bientot: { label: 'Bientôt', className: 'bg-sky-soft text-sky-deep' },
}

const sessionModes: SessionMode[] = ['Présentiel', 'Hybride', 'Distanciel']

type FormationDraft = {
  title: string
  shortTitle: string
  tagline: string
  description: string
  level: string
  levelBadge: string
  duration: string
  durationBadge: string
  nextSession: string
  nextSessionShort: string
  price: string
  funding: string
  status: 'open' | 'soon'
  statusLabel: string
  published: boolean
  featured: boolean
  coverAccent: FormationRecord['coverAccent']
}

type SessionDraft = {
  formationSlug: string
  date: string
  label: string
  mode: SessionMode
  places: number
  inscrits: number
  statut: SessionStatus
  note: string
  published: boolean
}

function emptyFormationDraft(): FormationDraft {
  return {
    title: '',
    shortTitle: '',
    tagline: '',
    description: '',
    level: 'Bac +5',
    levelBadge: 'Bac +5',
    duration: '3 + 6 mois',
    durationBadge: '3 + 6 mois',
    nextSession: 'Prochainement',
    nextSessionShort: 'Prochainement',
    price: '8 850 € HT',
    funding: 'CPF, OPCO, France Travail',
    status: 'soon',
    statusLabel: 'Prochainement',
    published: false,
    featured: false,
    coverAccent: 'sky',
  }
}

function emptySessionDraft(formationSlug: string): SessionDraft {
  return {
    formationSlug,
    date: '2027-01-15',
    label: 'Nouvelle rentrée',
    mode: 'Présentiel',
    places: 18,
    inscrits: 0,
    statut: 'ouverte',
    note: '',
    published: true,
  }
}

export function ContentAdminPage() {
  const { user } = useAuth()
  const database = useDatabase()
  const [tab, setTab] = useState<'formations' | 'sessions'>('formations')

  const [formationModal, setFormationModal] = useState(false)
  const [editingFormation, setEditingFormation] = useState<FormationRecord | null>(null)
  const [formationDraft, setFormationDraft] = useState<FormationDraft>(emptyFormationDraft)
  const [formationNotice, setFormationNotice] = useState('')

  const [sessionModal, setSessionModal] = useState(false)
  const [editingSession, setEditingSession] = useState<SessionRecord | null>(null)
  const [sessionDraft, setSessionDraft] = useState<SessionDraft>(() =>
    emptySessionDraft(database.formations[0]?.slug ?? ''),
  )
  const [sessionNotice, setSessionNotice] = useState('')

  const actorName = user ? `${user.prenom} ${user.nom}` : 'Administrateur'

  function openCreateFormation() {
    setEditingFormation(null)
    setFormationDraft(emptyFormationDraft())
    setFormationNotice('')
    setFormationModal(true)
  }

  function openEditFormation(formation: FormationRecord) {
    setEditingFormation(formation)
    setFormationDraft({
      title: formation.title,
      shortTitle: formation.shortTitle,
      tagline: formation.tagline,
      description: formation.description,
      level: formation.level,
      levelBadge: formation.levelBadge,
      duration: formation.duration,
      durationBadge: formation.durationBadge,
      nextSession: formation.nextSession,
      nextSessionShort: formation.nextSessionShort,
      price: formation.price,
      funding: formation.funding,
      status: formation.status,
      statusLabel: formation.statusLabel,
      published: formation.published,
      featured: formation.featured,
      coverAccent: formation.coverAccent,
    })
    setFormationNotice('')
    setFormationModal(true)
  }

  function saveFormation() {
    if (formationDraft.title.trim() === '') {
      setFormationNotice('Le titre de la formation est obligatoire.')
      return
    }

    if (editingFormation) {
      dataStore.updateFormation(editingFormation.slug, formationDraft)
      dataStore.addJournal({
        type: 'contenu',
        action: 'Mise à jour d’une formation',
        cible: formationDraft.shortTitle || formationDraft.title,
        acteurId: user?.id,
        acteurNom: actorName,
        statut: 'succes',
      })
    } else {
      const slug = slugify(formationDraft.title)
      if (database.formations.some((formation) => formation.slug === slug)) {
        setFormationNotice('Une formation avec ce titre existe déjà.')
        return
      }

      dataStore.addFormation({
        ...formationDraft,
        slug,
        objectives: [],
        targetAudience: [],
        prerequisites: [],
        blocks: [],
        outcomes: [],
        evaluation: [],
        certification: '',
      })
      dataStore.addJournal({
        type: 'contenu',
        action: 'Création d’une formation',
        cible: formationDraft.shortTitle || formationDraft.title,
        acteurId: user?.id,
        acteurNom: actorName,
        statut: 'succes',
      })
    }

    setFormationModal(false)
    setEditingFormation(null)
  }

  function removeFormation(formation: FormationRecord) {
    if (
      !window.confirm(
        `Supprimer « ${formation.shortTitle} » ? Les rentrées associées seront également supprimées.`,
      )
    ) {
      return
    }

    dataStore.deleteFormation(formation.slug)
    dataStore.addJournal({
      type: 'contenu',
      action: 'Suppression d’une formation',
      cible: formation.shortTitle,
      acteurId: user?.id,
      acteurNom: actorName,
      statut: 'succes',
    })
  }

  function toggleFormationFlag(formation: FormationRecord, key: 'published' | 'featured') {
    dataStore.updateFormation(formation.slug, { [key]: !formation[key] })
    dataStore.addJournal({
      type: 'contenu',
      action: key === 'published' ? 'Publication d’une formation' : 'Mise en avant d’une formation',
      cible: formation.shortTitle,
      acteurId: user?.id,
      acteurNom: actorName,
      statut: 'succes',
    })
  }

  function openCreateSession() {
    setEditingSession(null)
    setSessionDraft(emptySessionDraft(database.formations[0]?.slug ?? ''))
    setSessionNotice('')
    setSessionModal(true)
  }

  function openEditSession(session: SessionRecord) {
    setEditingSession(session)
    setSessionDraft({
      formationSlug: session.formationSlug,
      date: session.date,
      label: session.label,
      mode: session.mode,
      places: session.places,
      inscrits: session.inscrits,
      statut: session.statut,
      note: session.note ?? '',
      published: session.published,
    })
    setSessionNotice('')
    setSessionModal(true)
  }

  function saveSession() {
    if (!sessionDraft.formationSlug) {
      setSessionNotice('Sélectionnez une formation.')
      return
    }

    if (editingSession) {
      dataStore.updateSession(editingSession.id, sessionDraft)
    } else {
      dataStore.addSession(sessionDraft)
    }

    dataStore.addJournal({
      type: 'contenu',
      action: editingSession ? 'Mise à jour d’une rentrée' : 'Création d’une rentrée',
      cible: sessionDraft.label,
      acteurId: user?.id,
      acteurNom: actorName,
      statut: 'succes',
    })

    setSessionModal(false)
    setEditingSession(null)
  }

  function removeSession(session: SessionRecord) {
    if (!window.confirm(`Supprimer la rentrée « ${session.label} » ?`)) {
      return
    }

    dataStore.deleteSession(session.id)
    dataStore.addJournal({
      type: 'contenu',
      action: 'Suppression d’une rentrée',
      cible: session.label,
      acteurId: user?.id,
      acteurNom: actorName,
      statut: 'succes',
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Formations et rentrées"
        description="Publiez les parcours, mettez-les en avant et tenez à jour le calendrier des sessions."
        actions={
          <Button
            size="sm"
            onClick={tab === 'formations' ? openCreateFormation : openCreateSession}
          >
            <Plus className="size-4" aria-hidden="true" />
            {tab === 'formations' ? 'Nouvelle formation' : 'Nouvelle rentrée'}
          </Button>
        }
      />

      <div className="flex w-fit gap-1 rounded border border-brand-line bg-white p-1">
        {(
          [
            { id: 'formations', label: 'Formations', count: database.formations.length },
            { id: 'sessions', label: 'Rentrées', count: database.sessions.length },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={[
              'inline-flex items-center gap-2 rounded px-3 py-1.5 text-[13px] font-semibold transition',
              tab === item.id ? 'bg-primary text-white' : 'text-slate-500 hover:text-ink',
            ].join(' ')}
          >
            {item.label}
            <span
              className={[
                'rounded-full px-1.5 py-0.5 text-[10px] font-bold',
                tab === item.id ? 'bg-white/25' : 'bg-slate-100 text-slate-600',
              ].join(' ')}
            >
              {item.count}
            </span>
          </button>
        ))}
      </div>

      {tab === 'formations' ? (
        <Panel>
          {database.formations.length === 0 ? (
            <EmptyState
              icon={<Layers className="size-6" aria-hidden="true" />}
              title="Aucune formation"
              description="Créez votre premier parcours pour alimenter le catalogue public."
              action={<Button onClick={openCreateFormation}>Créer une formation</Button>}
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {database.formations.map((formation) => (
                <article
                  key={formation.slug}
                  className="flex flex-col gap-2.5 overflow-hidden rounded border border-brand-line/80 bg-white"
                >
                  <div className={`relative h-16 ${accents[formation.coverAccent]}`}>
                    <div className="relative flex h-full items-start justify-between p-2.5">
                      <Badge variant="inverse" className="bg-white/90 text-ink">
                        {formation.levelBadge}
                      </Badge>
                      <button
                        type="button"
                        onClick={() => toggleFormationFlag(formation, 'featured')}
                        aria-pressed={formation.featured}
                        className={[
                          'inline-flex size-8 items-center justify-center rounded border shadow-soft transition',
                          formation.featured
                            ? 'border-white bg-white text-primary'
                            : 'border-white/60 bg-white/95 text-slate-500 hover:text-primary',
                        ].join(' ')}
                        aria-label={
                          formation.featured
                            ? `Retirer ${formation.shortTitle} de la une`
                            : `Mettre ${formation.shortTitle} en avant`
                        }
                      >
                        <Star
                          className={['size-4', formation.featured ? 'fill-primary' : ''].join(
                            ' ',
                          )}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col gap-2 px-3.5 pb-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-[13px] font-bold text-ink">{formation.shortTitle}</h3>
                      <span
                        className={[
                          'inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold',
                          formation.published
                            ? 'bg-primary text-white'
                            : 'border border-brand-line bg-white text-slate-600',
                        ].join(' ')}
                      >
                        <span
                          aria-hidden="true"
                          className={[
                            'size-1.5 rounded-full',
                            formation.published ? 'bg-white' : 'bg-slate-400',
                          ].join(' ')}
                        />
                        {formation.published ? 'Publiée' : 'Brouillon'}
                      </span>
                    </div>
                    <p className="line-clamp-2 text-xs leading-5 text-brand-muted">
                      {formation.tagline}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {formation.duration}, {formation.nextSessionShort}, {formation.price}
                    </p>

                    <div className="mt-auto flex items-center gap-2 border-t border-brand-line pt-2.5">
                      <Toggle
                        checked={formation.published}
                        onChange={() => toggleFormationFlag(formation, 'published')}
                        label={`${formation.published ? 'Dépublier' : 'Publier'} ${formation.shortTitle}`}
                      />
                      <Link
                        to={`/formations/${formation.slug}`}
                        className="inline-flex size-8 items-center justify-center rounded text-slate-400 transition hover:bg-brand-surface hover:text-primary"
                        aria-label={`Voir ${formation.shortTitle} sur le site`}
                      >
                        <ExternalLink className="size-4" aria-hidden="true" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => openEditFormation(formation)}
                        className="ml-auto inline-flex size-8 items-center justify-center rounded text-slate-400 transition hover:bg-brand-surface hover:text-ink"
                        aria-label={`Modifier ${formation.shortTitle}`}
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFormation(formation)}
                        className="inline-flex size-8 items-center justify-center rounded text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                        aria-label={`Supprimer ${formation.shortTitle}`}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </Panel>
      ) : (
        <Panel>
          {database.sessions.length === 0 ? (
            <EmptyState
              icon={<CalendarDays className="size-6" aria-hidden="true" />}
              title="Aucune rentrée"
              description="Planifiez une session pour l’afficher sur le site public."
              action={<Button onClick={openCreateSession}>Créer une rentrée</Button>}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-line text-xs font-medium text-brand-muted">
                    <th className="py-2.5 pr-3 font-bold">Rentrée</th>
                    <th className="px-3 py-2.5 font-bold">Date</th>
                    <th className="px-3 py-2.5 font-bold">Mode</th>
                    <th className="px-3 py-2.5 font-bold">Inscrits</th>
                    <th className="px-3 py-2.5 font-bold">Statut</th>
                    <th className="px-3 py-2.5 font-bold">Publiée</th>
                    <th className="py-2.5 pl-3 text-right font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-line/70">
                  {[...database.sessions]
                    .sort((a, b) => a.date.localeCompare(b.date))
                    .map((session) => {
                      const formation = database.formations.find(
                        (item) => item.slug === session.formationSlug,
                      )
                      const status = sessionStatusStyles[session.statut]

                      return (
                        <tr key={session.id}>
                          <td className="py-3 pr-3">
                            <p className="font-bold text-ink">
                              {formation?.shortTitle ?? session.label}
                            </p>
                            <p className="text-[11px] text-brand-muted">{session.label}</p>
                          </td>
                          <td className="px-3 py-3 text-xs font-medium text-brand-muted">
                            {formatDate(session.date)}
                          </td>
                          <td className="px-3 py-3 text-xs text-brand-muted">{session.mode}</td>
                          <td className="px-3 py-3 text-xs font-semibold text-ink">
                            {session.inscrits}/{session.places}
                          </td>
                          <td className="px-3 py-3">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${status.className}`}
                            >
                              {status.label}
                            </span>
                          </td>
                          <td className="px-3 py-3">
                            <Toggle
                              checked={session.published}
                              onChange={() =>
                                dataStore.updateSession(session.id, {
                                  published: !session.published,
                                })
                              }
                              label={`Publier ${session.label}`}
                            />
                          </td>
                          <td className="py-3 pl-3">
                            <div className="flex justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => openEditSession(session)}
                                className="inline-flex size-8 items-center justify-center rounded text-slate-400 transition hover:bg-brand-surface hover:text-ink"
                                aria-label={`Modifier ${session.label}`}
                              >
                                <Pencil className="size-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeSession(session)}
                                className="inline-flex size-8 items-center justify-center rounded text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                                aria-label={`Supprimer ${session.label}`}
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
      )}

      <Modal
        open={formationModal}
        onClose={() => setFormationModal(false)}
        title={editingFormation ? 'Modifier la formation' : 'Nouvelle formation'}
        description="Les champs structurants sont repris sur la fiche publique."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setFormationModal(false)}>
              Annuler
            </Button>
            <Button onClick={saveFormation}>
              {editingFormation ? 'Enregistrer' : 'Créer la formation'}
            </Button>
          </>
        }
      >
        {formationNotice ? (
          <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {formationNotice}
          </p>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Titre complet" htmlFor="formation-title" className="sm:col-span-2">
            <input
              id="formation-title"
              value={formationDraft.title}
              onChange={(event) =>
                setFormationDraft({ ...formationDraft, title: event.target.value })
              }
              className={fieldClassName}
              placeholder="Spécialiste en maîtrise d’ouvrage des SI"
            />
          </Field>
          <Field label="Titre court" htmlFor="formation-short">
            <input
              id="formation-short"
              value={formationDraft.shortTitle}
              onChange={(event) =>
                setFormationDraft({ ...formationDraft, shortTitle: event.target.value })
              }
              className={fieldClassName}
              placeholder="MOA en SI"
            />
          </Field>
          <Field label="Niveau" htmlFor="formation-level">
            <input
              id="formation-level"
              value={formationDraft.levelBadge}
              onChange={(event) =>
                setFormationDraft({
                  ...formationDraft,
                  levelBadge: event.target.value,
                  level: event.target.value,
                })
              }
              className={fieldClassName}
              placeholder="Bac +5"
            />
          </Field>
          <Field label="Accroche" htmlFor="formation-tagline" className="sm:col-span-2">
            <textarea
              id="formation-tagline"
              value={formationDraft.tagline}
              onChange={(event) =>
                setFormationDraft({ ...formationDraft, tagline: event.target.value })
              }
              className={textareaClassName}
              placeholder="Pilotez des projets SI en veillant à la valeur apportée…"
            />
          </Field>
          <Field label="Description" htmlFor="formation-description" className="sm:col-span-2">
            <textarea
              id="formation-description"
              value={formationDraft.description}
              onChange={(event) =>
                setFormationDraft({ ...formationDraft, description: event.target.value })
              }
              className={textareaClassName}
            />
          </Field>
          <Field label="Durée" htmlFor="formation-duration">
            <input
              id="formation-duration"
              value={formationDraft.durationBadge}
              onChange={(event) =>
                setFormationDraft({
                  ...formationDraft,
                  durationBadge: event.target.value,
                  duration: event.target.value,
                })
              }
              className={fieldClassName}
              placeholder="3 + 6 mois"
            />
          </Field>
          <Field label="Prochaine session" htmlFor="formation-session">
            <input
              id="formation-session"
              value={formationDraft.nextSessionShort}
              onChange={(event) =>
                setFormationDraft({
                  ...formationDraft,
                  nextSessionShort: event.target.value,
                  nextSession: event.target.value,
                })
              }
              className={fieldClassName}
              placeholder="26 octobre 2026"
            />
          </Field>
          <Field label="Coût" htmlFor="formation-price">
            <input
              id="formation-price"
              value={formationDraft.price}
              onChange={(event) =>
                setFormationDraft({ ...formationDraft, price: event.target.value })
              }
              className={fieldClassName}
            />
          </Field>
          <Field label="Financement" htmlFor="formation-funding">
            <input
              id="formation-funding"
              value={formationDraft.funding}
              onChange={(event) =>
                setFormationDraft({ ...formationDraft, funding: event.target.value })
              }
              className={fieldClassName}
            />
          </Field>
          <Field label="Statut" htmlFor="formation-status">
            <select
              id="formation-status"
              value={formationDraft.status}
              onChange={(event) =>
                setFormationDraft({
                  ...formationDraft,
                  status: event.target.value as 'open' | 'soon',
                  statusLabel:
                    event.target.value === 'open' ? 'Inscriptions ouvertes' : 'Prochainement',
                })
              }
              className={fieldClassName}
            >
              <option value="open">Inscriptions ouvertes</option>
              <option value="soon">Prochainement</option>
            </select>
          </Field>
          <Field label="Couleur de couverture" htmlFor="formation-accent">
            <select
              id="formation-accent"
              value={formationDraft.coverAccent}
              onChange={(event) =>
                setFormationDraft({
                  ...formationDraft,
                  coverAccent: event.target.value as FormationRecord['coverAccent'],
                })
              }
              className={fieldClassName}
            >
              <option value="sky">Bleu ciel</option>
              <option value="teal">Turquoise</option>
              <option value="amber">Ambre</option>
              <option value="violet">Violet</option>
            </select>
          </Field>
          <div className="flex items-center justify-between rounded border border-brand-line bg-white px-3 py-2.5">
            <div>
              <p className="text-xs font-bold text-ink">Publier</p>
              <p className="text-[11px] text-brand-muted">Visible sur le site public</p>
            </div>
            <Toggle
              checked={formationDraft.published}
              onChange={(next) => setFormationDraft({ ...formationDraft, published: next })}
              label="Publier la formation"
            />
          </div>
          <div className="flex items-center justify-between rounded border border-brand-line bg-white px-3 py-2.5">
            <div>
              <p className="text-xs font-bold text-ink">Mettre en avant</p>
              <p className="text-[11px] text-brand-muted">Affichée sur l’accueil</p>
            </div>
            <Toggle
              checked={formationDraft.featured}
              onChange={(next) => setFormationDraft({ ...formationDraft, featured: next })}
              label="Mettre en avant la formation"
            />
          </div>
        </div>
      </Modal>

      <Modal
        open={sessionModal}
        onClose={() => setSessionModal(false)}
        title={editingSession ? 'Modifier la rentrée' : 'Nouvelle rentrée'}
        description="Une rentrée publiée apparaît dans le calendrier public."
        footer={
          <>
            <Button variant="ghost" onClick={() => setSessionModal(false)}>
              Annuler
            </Button>
            <Button onClick={saveSession}>
              {editingSession ? 'Enregistrer' : 'Créer la rentrée'}
            </Button>
          </>
        }
      >
        {sessionNotice ? (
          <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {sessionNotice}
          </p>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Formation" htmlFor="session-formation" className="sm:col-span-2">
            <select
              id="session-formation"
              value={sessionDraft.formationSlug}
              onChange={(event) =>
                setSessionDraft({ ...sessionDraft, formationSlug: event.target.value })
              }
              className={fieldClassName}
            >
              {database.formations.map((formation) => (
                <option key={formation.slug} value={formation.slug}>
                  {formation.shortTitle}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Libellé" htmlFor="session-label" className="sm:col-span-2">
            <input
              id="session-label"
              value={sessionDraft.label}
              onChange={(event) => setSessionDraft({ ...sessionDraft, label: event.target.value })}
              className={fieldClassName}
              placeholder="Rentrée d’octobre 2026"
            />
          </Field>
          <Field label="Date" htmlFor="session-date">
            <input
              id="session-date"
              type="date"
              value={sessionDraft.date}
              onChange={(event) => setSessionDraft({ ...sessionDraft, date: event.target.value })}
              className={fieldClassName}
            />
          </Field>
          <Field label="Mode" htmlFor="session-mode">
            <select
              id="session-mode"
              value={sessionDraft.mode}
              onChange={(event) =>
                setSessionDraft({ ...sessionDraft, mode: event.target.value as SessionMode })
              }
              className={fieldClassName}
            >
              {sessionModes.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Places" htmlFor="session-places">
            <input
              id="session-places"
              type="number"
              min={0}
              value={sessionDraft.places}
              onChange={(event) =>
                setSessionDraft({ ...sessionDraft, places: Number(event.target.value) })
              }
              className={fieldClassName}
            />
          </Field>
          <Field label="Inscrits" htmlFor="session-inscrits">
            <input
              id="session-inscrits"
              type="number"
              min={0}
              value={sessionDraft.inscrits}
              onChange={(event) =>
                setSessionDraft({ ...sessionDraft, inscrits: Number(event.target.value) })
              }
              className={fieldClassName}
            />
          </Field>
          <Field label="Statut" htmlFor="session-status">
            <select
              id="session-status"
              value={sessionDraft.statut}
              onChange={(event) =>
                setSessionDraft({ ...sessionDraft, statut: event.target.value as SessionStatus })
              }
              className={fieldClassName}
            >
              <option value="ouverte">Ouverte</option>
              <option value="complete">Complète</option>
              <option value="bientot">Bientôt</option>
            </select>
          </Field>
          <Field label="Note" htmlFor="session-note">
            <input
              id="session-note"
              value={sessionDraft.note}
              onChange={(event) => setSessionDraft({ ...sessionDraft, note: event.target.value })}
              className={fieldClassName}
              placeholder="Information complémentaire"
            />
          </Field>
          <div className="flex items-center justify-between rounded border border-brand-line bg-white px-3 py-2.5 sm:col-span-2">
            <div>
              <p className="text-xs font-bold text-ink">Publier la rentrée</p>
              <p className="text-[11px] text-brand-muted">Visible dans le calendrier public</p>
            </div>
            <Toggle
              checked={sessionDraft.published}
              onChange={(next) => setSessionDraft({ ...sessionDraft, published: next })}
              label="Publier la rentrée"
            />
          </div>
        </div>
      </Modal>
    </div>
  )
}
