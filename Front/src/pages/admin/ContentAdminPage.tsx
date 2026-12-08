import { useState } from 'react'
import { CalendarDays, Pencil, Plus, Trash2 } from 'lucide-react'
import { useAuth } from '@/lib/auth/AuthProvider'
import { dataStore } from '@/lib/db/store'
import { useDatabase } from '@/lib/db/useDatabase'
import type { SessionMode, SessionRecord, SessionStatus } from '@/lib/db/types'
import { formatDate } from '@/lib/format'
import {
  AdminPageHeader,
  EmptyState,
  Field,
  Modal,
  Panel,
  Toggle,
  fieldClassName,
} from '@/components/admin/AdminUI'
import { Button } from '@/components/ui/Button'
import { TrainingsAdmin } from '@/components/admin/TrainingsAdmin'

const sessionStatusStyles: Record<SessionStatus, { label: string; className: string }> = {
  ouverte: { label: 'Ouverte', className: 'bg-primary text-white' },
  complete: {
    label: 'Complète',
    className: 'border border-brand-line bg-slate-100 text-slate-600',
  },
  bientot: { label: 'Bientôt', className: 'bg-sky-soft text-sky-deep' },
}

const sessionModes: SessionMode[] = ['Présentiel', 'Hybride', 'Distanciel']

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
  const [createTraining, setCreateTraining] = useState(0)


  const [sessionModal, setSessionModal] = useState(false)
  const [editingSession, setEditingSession] = useState<SessionRecord | null>(null)
  const [sessionDraft, setSessionDraft] = useState<SessionDraft>(() =>
    emptySessionDraft(database.formations[0]?.slug ?? ''),
  )
  const [sessionNotice, setSessionNotice] = useState('')

  const actorName = user ? `${user.prenom} ${user.nom}` : 'Administrateur'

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
          tab === 'formations' ? (
            <Button size="sm" onClick={() => setCreateTraining((n) => n + 1)}>
              <Plus className="size-4" aria-hidden="true" />
              Nouvelle formation
            </Button>
          ) : tab === 'sessions' ? (
            <Button size="sm" onClick={openCreateSession}>
              <Plus className="size-4" aria-hidden="true" />
              Nouvelle rentrée
            </Button>
          ) : null
        }
      />

      <div className="flex w-fit gap-1 rounded border border-brand-line bg-white p-1">
        {(
          [
            { id: 'formations', label: 'Formations', count: null },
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
            {item.count === null ? null : (
            <span
              className={[
                'rounded-full px-1.5 py-0.5 text-[10px] font-bold',
                tab === item.id ? 'bg-white/25' : 'bg-slate-100 text-slate-600',
              ].join(' ')}
            >
              {item.count}
            </span>
            )}
          </button>
        ))}
      </div>

      {tab === 'formations' ? (
        <TrainingsAdmin createSignal={createTraining} />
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
