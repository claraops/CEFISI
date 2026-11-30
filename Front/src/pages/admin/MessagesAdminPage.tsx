import { useEffect, useMemo, useState } from 'react'
import {
  Archive,
  ArrowUpRight,
  CheckCheck,
  Clock,
  Inbox,
  Mail,
  MailOpen,
  MessageSquareReply,
  Phone,
  Search,
  Send,
  Trash2,
} from 'lucide-react'
import { useAuth } from '@/lib/auth/AuthProvider'
import { dataStore } from '@/lib/db/store'
import { useDatabase } from '@/lib/db/useDatabase'
import type { MessageRecord, MessageStatus } from '@/lib/db/types'
import { formatDateTime, formatRelative, initials } from '@/lib/format'
import {
  AdminPageHeader,
  EmptyState,
  Panel,
  StatCard,
  textareaClassName,
} from '@/components/admin/AdminUI'
import { Button } from '@/components/ui/Button'

const statusLabels: Record<MessageStatus, string> = {
  nouveau: 'Nouveau',
  lu: 'Lu',
  archive: 'Archivé',
}

const statusStyles: Record<MessageStatus, string> = {
  nouveau: 'bg-amber-100 text-amber-800',
  lu: 'bg-sky-100 text-sky-800',
  archive: 'bg-slate-100 text-slate-600',
}

const filters: Array<{ id: 'tous' | MessageStatus; label: string }> = [
  { id: 'tous', label: 'Tous' },
  { id: 'nouveau', label: 'Non lus' },
  { id: 'lu', label: 'Lus' },
  { id: 'archive', label: 'Archivés' },
]

export function MessagesAdminPage() {
  const { user } = useAuth()
  const database = useDatabase()

  const [filter, setFilter] = useState<'tous' | MessageStatus>('tous')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [reply, setReply] = useState('')
  const [notice, setNotice] = useState('')

  const actorName = user ? `${user.prenom} ${user.nom}` : 'Administrateur'

  const messages = useMemo(() => {
    const normalized = query.trim().toLowerCase()

    return [...database.messages]
      .filter((message) => filter === 'tous' || message.statut === filter)
      .filter((message) =>
        normalized === ''
          ? true
          : [message.nom, message.email, message.sujet, message.message]
              .join(' ')
              .toLowerCase()
              .includes(normalized),
      )
      .sort((a, b) => b.recuLe.localeCompare(a.recuLe))
  }, [database.messages, filter, query])

  const selected = messages.find((message) => message.id === selectedId) ?? messages[0] ?? null

  useEffect(() => {
    setReply(selected?.reponse ?? '')
  }, [selected?.id, selected?.reponse])

  const unread = database.messages.filter((message) => message.statut === 'nouveau').length
  const replied = database.messages.filter((message) => message.reponse).length
  const archived = database.messages.filter((message) => message.statut === 'archive').length

  function openMessage(message: MessageRecord) {
    setSelectedId(message.id)
    setNotice('')

    if (message.statut === 'nouveau') {
      dataStore.updateMessage(message.id, { statut: 'lu' })
    }
  }

  function sendReply() {
    if (!selected) {
      return
    }

    if (reply.trim().length < 5) {
      setNotice('La réponse doit contenir au moins quelques mots.')
      return
    }

    dataStore.updateMessage(selected.id, {
      reponse: reply.trim(),
      statut: 'lu',
      traiteLe: new Date().toISOString(),
    })
    dataStore.addJournal({
      type: 'message',
      action: 'Réponse à un message',
      cible: `${selected.nom} · ${selected.sujet}`,
      acteurId: user?.id,
      acteurNom: actorName,
      statut: 'succes',
    })
    setNotice('La réponse a été enregistrée dans le suivi du message.')
  }

  function archiveMessage(message: MessageRecord) {
    dataStore.updateMessage(message.id, {
      statut: message.statut === 'archive' ? 'lu' : 'archive',
      traiteLe: new Date().toISOString(),
    })
    dataStore.addJournal({
      type: 'message',
      action: message.statut === 'archive' ? 'Désarchivage d’un message' : 'Archivage d’un message',
      cible: `${message.nom} · ${message.sujet}`,
      acteurId: user?.id,
      acteurNom: actorName,
      statut: 'succes',
    })
  }

  function markUnread(message: MessageRecord) {
    dataStore.updateMessage(message.id, { statut: 'nouveau' })
  }

  function removeMessage(message: MessageRecord) {
    if (!window.confirm(`Supprimer définitivement le message de ${message.nom} ?`)) {
      return
    }

    dataStore.deleteMessage(message.id)
    dataStore.addJournal({
      type: 'message',
      action: 'Suppression d’un message',
      cible: `${message.nom} · ${message.sujet}`,
      acteurId: user?.id,
      acteurNom: actorName,
      statut: 'succes',
    })
    setSelectedId(null)
  }

  const mailtoHref = selected
    ? `mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.sujet}`)}&body=${encodeURIComponent(reply)}`
    : undefined

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow="Messagerie"
        title="Messages du site"
        description="Traitez les demandes reçues depuis le formulaire de contact et suivez les réponses."
        actions={
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-line bg-white px-3 py-1.5 text-xs font-semibold text-brand-muted">
            <Clock className="size-3.5 text-sky-600" aria-hidden="true" />
            Réponse conseillée sous 48 h
          </span>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Non lus"
          value={unread}
          detail="À traiter en priorité"
          icon={<Inbox className="size-5" aria-hidden="true" />}
          tone="amber"
        />
        <StatCard
          label="Réponses envoyées"
          value={replied}
          detail={`${database.messages.length} messages reçus`}
          icon={<MessageSquareReply className="size-5" aria-hidden="true" />}
          tone="teal"
        />
        <StatCard
          label="Archivés"
          value={archived}
          detail="Historique conservé"
          icon={<Archive className="size-5" aria-hidden="true" />}
          tone="sky"
        />
      </div>

      {notice ? (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-xs leading-5 text-teal-900">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="shrink-0 font-bold text-teal-700 hover:text-teal-900"
          >
            Fermer
          </button>
        </div>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] xl:items-start">
        <Panel>
          <div className="flex flex-col gap-3">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Rechercher un expéditeur, un sujet…"
                className="h-11 w-full rounded-xl border border-brand-line bg-slate-50 pr-3 pl-10 text-sm text-ink transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:outline-none"
                aria-label="Rechercher un message"
              />
            </div>
            <div className="flex flex-wrap gap-1 rounded-xl border border-brand-line bg-slate-50 p-1">
              {filters.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={[
                    'rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                    filter === item.id
                      ? 'bg-white text-sky-700 shadow-sm'
                      : 'text-slate-500 hover:text-ink',
                  ].join(' ')}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {messages.length === 0 ? (
            <EmptyState
              icon={<Inbox className="size-6" aria-hidden="true" />}
              title="Aucun message"
              description="Aucun message ne correspond à ce filtre. Les nouvelles demandes du site apparaîtront ici."
            />
          ) : (
            <ul className="flex max-h-[560px] flex-col divide-y divide-brand-line overflow-y-auto">
              {messages.map((message) => {
                const isActive = selected?.id === message.id

                return (
                  <li key={message.id}>
                    <button
                      type="button"
                      onClick={() => openMessage(message)}
                      className={[
                        'flex w-full items-start gap-3 px-2 py-3 text-left transition',
                        isActive ? 'rounded-xl bg-sky-50' : 'hover:bg-slate-50',
                      ].join(' ')}
                    >
                      <span className="relative inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[11px] font-bold text-slate-600">
                        {initials(message.nom)}
                        {message.statut === 'nouveau' ? (
                          <span
                            className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full border-2 border-white bg-rose-500"
                            aria-label="Non lu"
                          />
                        ) : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span
                            className={[
                              'truncate text-sm',
                              message.statut === 'nouveau'
                                ? 'font-bold text-ink'
                                : 'font-semibold text-ink/80',
                            ].join(' ')}
                          >
                            {message.nom}
                          </span>
                          <span
                            className={`ml-auto shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold ${statusStyles[message.statut]}`}
                          >
                            {statusLabels[message.statut]}
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate text-xs font-medium text-brand-muted">
                          {message.sujet}
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] text-slate-400">
                          {message.message}
                        </span>
                        <span className="mt-1 block text-[10px] text-slate-400">
                          {formatRelative(message.recuLe)}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </Panel>

        {selected ? (
          <Panel className="xl:sticky xl:top-24">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-brand-line pb-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-ink">{selected.sujet}</h2>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${statusStyles[selected.statut]}`}
                  >
                    {statusLabels[selected.statut]}
                  </span>
                </div>
                <p className="mt-1 text-xs text-brand-muted">
                  Reçu le {formatDateTime(selected.recuLe)}
                  {selected.traiteLe ? ` · traité le ${formatDateTime(selected.traiteLe)}` : ''}
                </p>
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => markUnread(selected)}
                  className="inline-flex size-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-sky-50 hover:text-sky-700"
                  aria-label="Marquer comme non lu"
                  title="Marquer comme non lu"
                >
                  <MailOpen className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => archiveMessage(selected)}
                  className="inline-flex size-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-ink"
                  aria-label={selected.statut === 'archive' ? 'Désarchiver' : 'Archiver'}
                  title={selected.statut === 'archive' ? 'Désarchiver' : 'Archiver'}
                >
                  <Archive className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => removeMessage(selected)}
                  className="inline-flex size-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                  aria-label="Supprimer le message"
                  title="Supprimer"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 rounded-xl bg-slate-50 p-3 text-xs text-brand-muted">
              <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                <Mail className="size-3.5 text-sky-600" aria-hidden="true" />
                {selected.email}
              </span>
              {selected.telephone ? (
                <a
                  href={`tel:${selected.telephone.replace(/\s/g, '')}`}
                  className="inline-flex items-center gap-1.5 transition hover:text-sky-700"
                >
                  <Phone className="size-3.5 text-teal-600" aria-hidden="true" />
                  {selected.telephone}
                </a>
              ) : null}
              <span className="inline-flex items-center gap-1.5">
                <CheckCheck className="size-3.5 text-teal-600" aria-hidden="true" />
                Formulaire de contact
              </span>
            </div>

            <div className="rounded-xl border border-brand-line/70 bg-white p-4">
              <p className="text-sm leading-7 whitespace-pre-line text-brand-muted">
                {selected.message}
              </p>
            </div>

            {selected.reponse ? (
              <div className="rounded-xl border border-teal-200 bg-teal-50 p-4">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-teal-800 uppercase">
                  <MessageSquareReply className="size-3.5" aria-hidden="true" />
                  Réponse enregistrée
                </p>
                <p className="mt-1.5 text-sm leading-6 whitespace-pre-line text-teal-900/85">
                  {selected.reponse}
                </p>
              </div>
            ) : null}

            <div className="flex flex-col gap-2">
              <label
                htmlFor="message-reply"
                className="text-xs font-bold tracking-wide text-slate-600 uppercase"
              >
                Répondre
              </label>
              <textarea
                id="message-reply"
                value={reply}
                onChange={(event) => setReply(event.target.value)}
                className={textareaClassName}
                placeholder={`Bonjour ${selected.nom.split(' ')[0]}, merci pour votre message…`}
              />
              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" onClick={sendReply}>
                  <Send className="size-4" aria-hidden="true" />
                  Enregistrer la réponse
                </Button>
                {mailtoHref ? (
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-sky-700 transition hover:bg-sky-50"
                  >
                    Ouvrir dans ma messagerie
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                ) : null}
              </div>
              <p className="text-[11px] leading-4 text-slate-400">
                La réponse est conservée dans le suivi local du message. L’envoi réel sera assuré
                par l’API de messagerie.
              </p>
            </div>
          </Panel>
        ) : (
          <Panel>
            <EmptyState
              icon={<Mail className="size-6" aria-hidden="true" />}
              title="Aucun message sélectionné"
              description="Choisissez un message dans la liste pour lire son contenu et y répondre."
            />
          </Panel>
        )}
      </div>
    </div>
  )
}
