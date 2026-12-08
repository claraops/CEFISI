import { useEffect, useState } from 'react'
import { Archive, Inbox, Mail, MailOpen, Phone, Search, Trash2 } from 'lucide-react'
import { AdminPageHeader, EmptyState, Modal, Panel } from '@/components/admin/AdminUI'
import { formatDateTime } from '@/lib/format'
import {
  messageStatusLabels,
  messagesApi,
  UNREAD_CHANGED_EVENT,
  type ApiMessage,
  type MessagePage,
  type MessageStatus,
} from '@/lib/messages'
import { useMutation } from '@/lib/useMutation'

const filters: Array<{ id: MessageStatus | null; label: string }> = [
  { id: null, label: 'Tous' },
  { id: 'NEW', label: 'Non lus' },
  { id: 'READ', label: 'Lus' },
  { id: 'ARCHIVED', label: 'Archivés' },
]

const badgeClass: Record<MessageStatus, string> = {
  NEW: 'badge-primary',
  READ: 'badge-soft',
  ARCHIVED: 'badge-ghost',
}

export function MessagesAdminPage() {
  const [filter, setFilter] = useState<MessageStatus | null>(null)
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')
  const [page, setPage] = useState(0)
  const [data, setData] = useState<MessagePage | null>(null)
  const [error, setError] = useState(false)
  const [reload, setReload] = useState(0)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [toDelete, setToDelete] = useState<ApiMessage | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => { setDebounced(query); setPage(0) }, 300)
    return () => clearTimeout(timer)
  }, [query])

  useEffect(() => {
    let cancelled = false
    messagesApi.list(filter, debounced, page).then(
      (result) => { if (!cancelled) { setData(result); setError(false) } },
      () => { if (!cancelled) setError(true) },
    )
    return () => { cancelled = true }
  }, [filter, debounced, page, reload])

  const changed = () => {
    setReload((n) => n + 1)
    window.dispatchEvent(new Event(UNREAD_CHANGED_EVENT))
  }

  const setStatus = useMutation((m: ApiMessage, status: MessageStatus) => messagesApi.setStatus(m.id, status))
  const remove = useMutation((m: ApiMessage) => messagesApi.remove(m.id))

  const messages = data?.content ?? []
  const selected = messages.find((m) => m.id === selectedId) ?? null

  const open = async (m: ApiMessage) => {
    setSelectedId(m.id)
    if (m.status === 'NEW' && (await setStatus.run(m, 'READ'))) changed()
  }
  const change = async (m: ApiMessage, status: MessageStatus) => {
    if (await setStatus.run(m, status)) changed()
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Messages du site"
        description="Traitez les demandes reçues depuis le formulaire de contact. Réponse conseillée sous 48 h."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div role="tablist" className="tabs tabs-box w-fit">
          {filters.map((f) => (
            <button key={f.label} type="button" role="tab" aria-selected={filter === f.id} className={['tab', filter === f.id ? 'tab-active' : ''].join(' ')} onClick={() => { setFilter(f.id); setPage(0) }}>
              {f.label}
              {f.id === 'NEW' && data ? <span className="badge badge-primary badge-sm ml-2">{data.unread}</span> : null}
            </button>
          ))}
        </div>
        <label className="input w-full sm:ml-auto sm:max-w-xs">
          <Search className="size-4 opacity-60" aria-hidden="true" />
          <input type="search" placeholder="Nom, e-mail, objet" aria-label="Rechercher un message" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>

      {setStatus.error ? <p role="alert" className="alert alert-error alert-soft py-2 text-sm">{setStatus.error}</p> : null}

      {error ? (
        <div role="alert" className="alert alert-error alert-soft">
          <span>Impossible de charger les messages.</span>
          <button type="button" className="btn btn-sm" onClick={() => setReload((n) => n + 1)}>Réessayer</button>
        </div>
      ) : data === null ? (
        <div className="flex flex-col gap-2" aria-busy="true" aria-label="Chargement des messages">
          {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-16" />)}
        </div>
      ) : messages.length === 0 ? (
        <EmptyState
          icon={<Inbox className="size-6" aria-hidden="true" />}
          title={filter || debounced ? 'Aucun message ne correspond' : 'Aucun message reçu'}
          description={filter || debounced ? 'Changez le filtre ou la recherche.' : 'Les demandes envoyées depuis la page Contact apparaîtront ici.'}
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <Panel>
            <ul className="menu w-full gap-1 p-0">
              {messages.map((m) => (
                <li key={m.id}>
                  <button type="button" className={['flex-col items-start gap-1', selected?.id === m.id ? 'menu-active' : ''].join(' ')} onClick={() => open(m)}>
                    <span className="flex w-full items-center gap-2">
                      <span className={['truncate text-sm', m.status === 'NEW' ? 'font-bold' : 'font-medium'].join(' ')}>{m.name}</span>
                      <span className={['badge badge-sm ml-auto', badgeClass[m.status]].join(' ')}>{messageStatusLabels[m.status]}</span>
                    </span>
                    <span className="w-full truncate text-xs opacity-70">{m.subject}</span>
                    <span className="text-[11px] opacity-60">{formatDateTime(m.sentAt)}</span>
                  </button>
                </li>
              ))}
            </ul>
            {data.totalPages > 1 ? (
              <div className="join mt-3 flex justify-center">
                <button type="button" className="btn join-item btn-sm" disabled={page === 0} onClick={() => setPage(page - 1)}>Précédent</button>
                <span className="btn join-item btn-sm btn-disabled">{page + 1} / {data.totalPages}</span>
                <button type="button" className="btn join-item btn-sm" disabled={page + 1 >= data.totalPages} onClick={() => setPage(page + 1)}>Suivant</button>
              </div>
            ) : null}
          </Panel>

          <Panel>
            {selected ? (
              <article className="flex flex-col gap-4">
                <header className="flex flex-col gap-1">
                  <h2 className="text-base font-bold">{selected.subject}</h2>
                  <p className="text-sm">{selected.name}</p>
                  <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs opacity-70">
                    <a className="link inline-flex items-center gap-1" href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}><Mail className="size-3.5" aria-hidden="true" />{selected.email}</a>
                    {selected.phone ? <a className="link inline-flex items-center gap-1" href={`tel:${selected.phone}`}><Phone className="size-3.5" aria-hidden="true" />{selected.phone}</a> : null}
                    <span>{formatDateTime(selected.sentAt)}</span>
                  </p>
                </header>
                <p className="text-sm leading-6 whitespace-pre-wrap">{selected.message}</p>
                <div className="flex flex-wrap gap-2 border-t border-base-300 pt-3">
                  <a className="btn btn-primary btn-sm" href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}>
                    <Mail className="size-4" aria-hidden="true" />Répondre par e-mail
                  </a>
                  {selected.status !== 'NEW' ? (
                    <button type="button" className="btn btn-ghost btn-sm" disabled={setStatus.saving} onClick={() => change(selected, 'NEW')}>
                      <MailOpen className="size-4" aria-hidden="true" />Marquer non lu
                    </button>
                  ) : null}
                  <button type="button" className="btn btn-ghost btn-sm" disabled={setStatus.saving} onClick={() => change(selected, selected.status === 'ARCHIVED' ? 'READ' : 'ARCHIVED')}>
                    <Archive className="size-4" aria-hidden="true" />{selected.status === 'ARCHIVED' ? 'Désarchiver' : 'Archiver'}
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm text-error sm:ml-auto" onClick={() => setToDelete(selected)}>
                    <Trash2 className="size-4" aria-hidden="true" />Supprimer
                  </button>
                </div>
              </article>
            ) : (
              <p className="py-10 text-center text-sm opacity-70">Sélectionnez un message pour le lire.</p>
            )}
          </Panel>
        </div>
      )}

      <Modal
        open={toDelete !== null}
        title="Supprimer le message"
        description="Suppression définitive, sans retour possible. L’action est tracée dans l’historique sans le contenu du message."
        onClose={() => { setToDelete(null); remove.clearError() }}
        footer={
          <>
            {remove.error ? <p role="alert" className="mr-auto text-sm text-error">{remove.error}</p> : null}
            <button type="button" className="btn btn-ghost" onClick={() => { setToDelete(null); remove.clearError() }}>Annuler</button>
            <button type="button" className="btn btn-error" disabled={remove.saving} onClick={async () => { if (toDelete && (await remove.run(toDelete)) !== null) { setToDelete(null); setSelectedId(null); changed() } }}>
              {remove.saving ? 'Suppression en cours' : 'Supprimer'}
            </button>
          </>
        }
      >
        <p className="text-sm">{toDelete ? `${toDelete.name}, ${toDelete.subject}` : ''}</p>
      </Modal>
    </div>
  )
}
