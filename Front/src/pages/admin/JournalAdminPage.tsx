import { useMemo, useState } from 'react'
import {
  Activity,
  Download,
  FileText,
  History,
  LogIn,
  Search,
  Server,
  Trash2,
  UserCog,
} from 'lucide-react'
import { useAuth } from '@/lib/auth/AuthProvider'
import { dataStore } from '@/lib/db/store'
import { useDatabase } from '@/lib/db/useDatabase'
import type { JournalEntry, JournalType } from '@/lib/db/types'
import { formatDateTime } from '@/lib/format'
import { AdminPageHeader, EmptyState, Panel, StatCard } from '@/components/admin/AdminUI'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'

const typeLabels: Record<JournalType, string> = {
  connexion: 'Connexion',
  contenu: 'Contenu',
  document: 'Document',
  utilisateur: 'Utilisateur',
  message: 'Message',
  systeme: 'Système',
}

const typeStyles: Record<JournalType, string> = {
  connexion: 'bg-sky-100 text-sky-800',
  contenu: 'bg-violet-100 text-violet-800',
  document: 'bg-teal-100 text-teal-800',
  utilisateur: 'bg-amber-100 text-amber-800',
  message: 'bg-cyan-100 text-cyan-800',
  systeme: 'bg-slate-100 text-slate-700',
}

const journalTypes = Object.keys(typeLabels) as JournalType[]

function toCsv(entries: JournalEntry[]) {
  const header = ['Date', 'Type', 'Action', 'Cible', 'Acteur', 'Statut']
  const rows = entries.map((entry) => [
    formatDateTime(entry.creeLe),
    typeLabels[entry.type],
    entry.action,
    entry.cible,
    entry.acteurNom,
    entry.statut === 'echec' ? 'Échec' : 'Succès',
  ])

  return [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(';'))
    .join('\r\n')
}

export function JournalAdminPage() {
  const { user } = useAuth()
  const database = useDatabase()

  const [typeFilter, setTypeFilter] = useState<'tous' | JournalType>('tous')
  const [query, setQuery] = useState('')
  const [notice, setNotice] = useState('')

  const entries = useMemo(() => {
    const normalized = query.trim().toLowerCase()

    return [...database.journal]
      .filter((entry) => typeFilter === 'tous' || entry.type === typeFilter)
      .filter((entry) =>
        normalized === ''
          ? true
          : [entry.action, entry.cible, entry.acteurNom].join(' ').toLowerCase().includes(normalized),
      )
      .sort((a, b) => b.creeLe.localeCompare(a.creeLe))
  }, [database.journal, query, typeFilter])

  const failures = database.journal.filter((entry) => entry.statut === 'echec').length

  function exportCsv() {
    const blob = new Blob([`\uFEFF${toCsv(entries)}`], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `journal-cefisi-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
    setNotice(`${entries.length} entrées exportées au format CSV.`)
  }

  function clearJournal() {
    if (!window.confirm('Effacer tout le journal d’activité ? Cette action est irréversible.')) {
      return
    }

    dataStore.clearJournal()
    dataStore.addJournal({
      type: 'systeme',
      action: 'Purge du journal',
      cible: 'Historique d’activité',
      acteurId: user?.id,
      acteurNom: user ? `${user.prenom} ${user.nom}` : 'Super administrateur',
      statut: 'succes',
    })
    setNotice('Le journal a été purgé.')
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow="Historique"
        title="Journal d’activité"
        description="Tracez les connexions, publications et modifications réalisées dans le back-office."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={exportCsv}>
              <Download className="size-4" aria-hidden="true" />
              Exporter CSV
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={clearJournal}
              className="border-rose-200 text-rose-700"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              Purger
            </Button>
          </>
        }
      />

      {notice ? (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs leading-5 text-sky-900">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="shrink-0 font-bold text-sky-700 hover:text-sky-900"
          >
            Fermer
          </button>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Entrées"
          value={database.journal.length}
          detail="250 dernières actions"
          icon={<History className="size-5" aria-hidden="true" />}
          tone="sky"
        />
        <StatCard
          label="Connexions"
          value={database.journal.filter((entry) => entry.type === 'connexion').length}
          detail={`${failures} échec${failures > 1 ? 's' : ''} enregistré${failures > 1 ? 's' : ''}`}
          icon={<LogIn className="size-5" aria-hidden="true" />}
          tone="violet"
        />
        <StatCard
          label="Contenus & documents"
          value={
            database.journal.filter(
              (entry) => entry.type === 'contenu' || entry.type === 'document',
            ).length
          }
          detail="Publications et mises à jour"
          icon={<FileText className="size-5" aria-hidden="true" />}
          tone="teal"
        />
        <StatCard
          label="Comptes"
          value={database.journal.filter((entry) => entry.type === 'utilisateur').length}
          detail="Créations et modifications"
          icon={<UserCog className="size-5" aria-hidden="true" />}
          tone="amber"
        />
      </div>

      <Panel>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher une action, une cible ou un acteur…"
              className="h-11 w-full rounded-xl border border-brand-line bg-slate-50 pr-3 pl-10 text-sm text-ink transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:outline-none"
              aria-label="Rechercher dans le journal"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(event) =>
              setTypeFilter(
                event.target.value === 'tous' ? 'tous' : (event.target.value as JournalType),
              )
            }
            className="h-11 rounded-xl border border-brand-line bg-slate-50 px-3 text-sm font-medium text-ink focus:border-sky-400 focus:bg-white focus:outline-none"
            aria-label="Filtrer par type"
          >
            <option value="tous">Tous les types</option>
            {journalTypes.map((type) => (
              <option key={type} value={type}>
                {typeLabels[type]}
              </option>
            ))}
          </select>
        </div>

        {entries.length === 0 ? (
          <EmptyState
            icon={<Activity className="size-6" aria-hidden="true" />}
            title="Aucune activité"
            description="Aucune entrée ne correspond à ces filtres. Les actions du back-office apparaîtront ici."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-brand-line text-[10px] font-bold tracking-[0.1em] text-slate-400 uppercase">
                  <th className="py-2.5 pr-3 font-bold">Action</th>
                  <th className="px-3 py-2.5 font-bold">Type</th>
                  <th className="px-3 py-2.5 font-bold">Acteur</th>
                  <th className="px-3 py-2.5 font-bold">Statut</th>
                  <th className="py-2.5 pl-3 text-right font-bold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-line/70">
                {entries.map((entry) => (
                  <tr key={entry.id} className="align-top">
                    <td className="py-3 pr-3">
                      <p className="font-bold text-ink">{entry.action}</p>
                      <p className="text-[11px] text-brand-muted">{entry.cible}</p>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${typeStyles[entry.type]}`}
                      >
                        {typeLabels[entry.type]}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-xs font-medium text-brand-muted">
                      {entry.acteurNom}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={[
                          'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold',
                          entry.statut === 'echec'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-teal-100 text-teal-800',
                        ].join(' ')}
                      >
                        {entry.statut === 'echec' ? 'Échec' : 'Succès'}
                      </span>
                    </td>
                    <td className="py-3 pl-3 text-right text-[11px] whitespace-nowrap text-slate-400">
                      {formatDateTime(entry.creeLe)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <div className="flex flex-wrap gap-2">
        <Badge variant="muted">
          <Server className="size-3" aria-hidden="true" />
          Journal conservé localement · 250 entrées max
        </Badge>
        <Badge variant="outline">{entries.length} entrées affichées</Badge>
      </div>
    </div>
  )
}
