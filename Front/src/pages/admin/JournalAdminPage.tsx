import { useCallback, useEffect, useState } from 'react'
import { Activity, AlertTriangle, ChevronLeft, ChevronRight, Eye, Search } from 'lucide-react'
import { api } from '@/lib/api'
import {
  auditQuery,
  diffLines,
  labelOfAction,
  labelOfTarget,
  targetTypeLabels,
  type AuditEntry,
  type AuditPage,
} from '@/lib/audit'
import { formatDateTime } from '@/lib/format'
import { AdminPageHeader, EmptyState, Modal, Panel } from '@/components/admin/AdminUI'
import { Button } from '@/components/ui/Button'

const lineStyles = {
  added: 'bg-green-50 text-green-800',
  removed: 'bg-red-50 text-red-800 line-through',
  same: 'text-brand-muted',
} as const

const inputClass =
  'h-11 rounded border border-brand-line bg-slate-50 px-3 text-sm text-ink transition focus:border-primary focus:bg-white focus:outline-none'

function Skeleton() {
  return (
    <div className="flex flex-col gap-3" role="status" aria-label="Chargement de l’historique">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="skeleton h-12 w-full" />
      ))}
    </div>
  )
}

export function JournalAdminPage() {
  const [actor, setActor] = useState('')
  const [targetType, setTargetType] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(0)
  const [result, setResult] = useState<AuditPage | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [selected, setSelected] = useState<AuditEntry | null>(null)

  const load = useCallback(async () => {
    setStatus('loading')
    try {
      setResult(
        await api.get<AuditPage>(
          `/admin/audit-logs?${auditQuery({ actor, targetType, from, to, page })}`,
        ),
      )
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }, [actor, targetType, from, to, page])

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 250)
    return () => window.clearTimeout(timer)
  }, [load])

  function filter<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value)
      setPage(0)
    }
  }

  const entries = result?.content ?? []
  const diff = selected ? diffLines(selected.before, selected.after) : []

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Historique des modifications"
        description="Qui a modifié quoi, quand, avec la valeur avant et après. Le journal est en lecture seule."
      />

      <Panel>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[1fr_12rem_10rem_10rem]">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={actor}
              onChange={(event) => filter(setActor)(event.target.value)}
              placeholder="Acteur"
              aria-label="Filtrer par acteur"
              className={`${inputClass} w-full pl-10`}
            />
          </div>
          <select
            value={targetType}
            onChange={(event) => filter(setTargetType)(event.target.value)}
            aria-label="Filtrer par type d’élément"
            className={inputClass}
          >
            <option value="">Tous les éléments</option>
            {Object.entries(targetTypeLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={from}
            max={to || undefined}
            onChange={(event) => filter(setFrom)(event.target.value)}
            aria-label="Depuis le"
            className={inputClass}
          />
          <input
            type="date"
            value={to}
            min={from || undefined}
            onChange={(event) => filter(setTo)(event.target.value)}
            aria-label="Jusqu’au"
            className={inputClass}
          />
        </div>

        {status === 'loading' && !result ? <Skeleton /> : null}

        {status === 'error' ? (
          <div role="alert" className="alert alert-error alert-soft items-start text-xs">
            <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
            <div className="flex flex-col gap-2">
              <span>
                Impossible de charger l’historique. Vérifiez votre connexion et réessayez.
              </span>
              <div>
                <Button variant="secondary" size="sm" onClick={() => void load()}>
                  Réessayer
                </Button>
              </div>
            </div>
          </div>
        ) : null}

        {status === 'ready' && entries.length === 0 ? (
          <EmptyState
            icon={<Activity className="size-6" aria-hidden="true" />}
            title="Aucune modification"
            description="Aucune entrée ne correspond à ces filtres. Les modifications du back-office apparaîtront ici."
          />
        ) : null}

        {entries.length > 0 ? (
          <div className={status === 'loading' ? 'overflow-x-auto opacity-60' : 'overflow-x-auto'}>
            <table className="table min-w-[44rem] text-[13px]">
              <caption className="sr-only">Historique des modifications</caption>
              <thead>
                <tr className="bg-base-200">
                  <th scope="col">Action</th>
                  <th scope="col">Élément</th>
                  <th scope="col">Acteur</th>
                  <th scope="col">Date</th>
                  <th scope="col">
                    <span className="sr-only">Détail</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.id}>
                    <th scope="row" className="font-medium">
                      {labelOfAction(entry.action)}
                    </th>
                    <td>
                      <span className="font-medium">{labelOfTarget(entry.targetType)}</span>
                      <span className="block text-[11px] text-brand-muted">
                        {entry.detail ?? entry.targetId}
                      </span>
                    </td>
                    <td>{entry.actor}</td>
                    <td className="whitespace-nowrap">{formatDateTime(entry.createdAt)}</td>
                    <td className="text-right">
                      <Button variant="secondary" size="sm" onClick={() => setSelected(entry)}>
                        <Eye className="size-4" aria-hidden="true" />
                        Détail
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {result && result.totalPages > 1 ? (
          <nav aria-label="Pagination" className="flex items-center justify-between gap-3 text-xs">
            <span className="text-brand-muted">
              Page {result.page + 1} sur {result.totalPages}, {result.totalElements} entrées
            </span>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={page === 0}
                onClick={() => setPage(page - 1)}
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
                Précédente
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={page + 1 >= result.totalPages}
                onClick={() => setPage(page + 1)}
              >
                Suivante
                <ChevronRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </nav>
        ) : null}
      </Panel>

      <Modal
        open={selected !== null}
        title={selected ? labelOfAction(selected.action) : ''}
        description={
          selected
            ? `${selected.actor}, ${formatDateTime(selected.createdAt)}, ${labelOfTarget(selected.targetType)} ${selected.detail ?? selected.targetId}`
            : undefined
        }
        onClose={() => setSelected(null)}
        size="lg"
      >
        {selected && (selected.before !== null || selected.after !== null) ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {(['before', 'after'] as const).map((side) => (
              <section key={side} aria-label={side === 'before' ? 'Avant' : 'Après'}>
                <h3 className="mb-1.5 text-xs font-bold text-ink">
                  {side === 'before' ? 'Avant' : 'Après'}
                </h3>
                <pre className="max-h-72 overflow-auto rounded border border-brand-line bg-slate-50 p-3 text-xs break-words whitespace-pre-wrap">
                  {selected[side] ?? '(vide)'}
                </pre>
              </section>
            ))}
            <section className="sm:col-span-2" aria-label="Différences">
              <h3 className="mb-1.5 text-xs font-bold text-ink">Différences</h3>
              <ul className="rounded border border-brand-line text-xs">
                {diff.map((line, index) => (
                  <li key={index} className={`px-3 py-1 ${lineStyles[line.kind]}`}>
                    {line.kind === 'added' ? '+ ' : line.kind === 'removed' ? '- ' : '  '}
                    {line.text}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        ) : (
          <p className="text-sm text-brand-muted">
            Cette entrée n’a pas de valeur avant et après à comparer.
          </p>
        )}
      </Modal>
    </div>
  )
}
