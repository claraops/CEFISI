import {
  ArrowRight,
  CalendarDays,
  Download,
  FileText,
  FolderOpen,
  Inbox,
  TrendingUp,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/lib/auth/AuthProvider'
import { useDatabase } from '@/lib/db/useDatabase'
import { documentCategoryLabels, roleLabels, type DocumentCategory } from '@/lib/db/types'
import { formatDate, formatRelative, initials } from '@/lib/format'
import { AdminPageHeader, Panel, StatCard } from '@/components/admin/AdminUI'
import { Badge } from '@/components/ui/Badge'
import { ButtonLink } from '@/components/ui/Button'

const categoryOrder: DocumentCategory[] = [
  'pedagogique',
  'administratif',
  'qualite',
  'entreprise',
  'orientation',
]

const messageStatusStyles: Record<string, string> = {
  nouveau: 'bg-amber-100 text-amber-800',
  lu: 'bg-sky-100 text-sky-800',
  archive: 'bg-slate-100 text-slate-600',
}

const sessionStatusStyles: Record<string, { label: string; className: string }> = {
  ouverte: { label: 'Ouverte', className: 'bg-teal-100 text-teal-800' },
  complete: { label: 'Complète', className: 'bg-rose-100 text-rose-700' },
  bientot: { label: 'Bientôt', className: 'bg-amber-100 text-amber-800' },
}

export function DashboardPage() {
  const { user } = useAuth()
  const database = useDatabase()

  const unread = database.messages.filter((message) => message.statut === 'nouveau').length
  const publishedDocuments = database.documents.filter((document) => document.publie)
  const downloads = database.documents.reduce((total, document) => total + document.telechargements, 0)
  const activeUsers = database.utilisateurs.filter((compte) => compte.statut === 'actif').length
  const openSessions = database.sessions.filter((session) => session.statut === 'ouverte').length
  const recentMessages = [...database.messages]
    .sort((a, b) => b.recuLe.localeCompare(a.recuLe))
    .slice(0, 4)
  const recentJournal = database.journal.slice(0, 5)
  const upcomingSessions = [...database.sessions]
    .filter((session) => session.published)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4)

  const maxCategory = Math.max(
    1,
    ...categoryOrder.map(
      (category) => database.documents.filter((document) => document.categorie === category).length,
    ),
  )

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow="Tableau de bord"
        title={`Bonjour ${user?.prenom ?? ''}, voici l’essentiel du CEFISI.`}
        description="Suivez l’activité du site, les documents publiés et les demandes reçues."
        actions={
          <>
            <ButtonLink to="/admin/documents" variant="secondary" size="sm">
              <FolderOpen className="size-4" aria-hidden="true" />
              Ajouter un document
            </ButtonLink>
            <ButtonLink to="/admin/messages" size="sm">
              <Inbox className="size-4" aria-hidden="true" />
              Boîte de réception
              {unread > 0 ? (
                <span className="rounded-full bg-white/25 px-1.5 text-[10px] font-bold">{unread}</span>
              ) : null}
            </ButtonLink>
          </>
        }
      />

      <div className="bg-deep relative overflow-hidden rounded-2xl p-5 text-white md:p-6">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-25" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -top-20 right-10 size-64 rounded-full bg-sky-400/25 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-center">
          <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-teal-400 text-lg font-bold text-ink">
            {initials(`${user?.prenom ?? ''} ${user?.nom ?? ''}`)}
          </span>
          <div className="flex-1">
            <p className="text-sm font-semibold text-white">
              {roleLabels[user?.role ?? 'admin']} · {formatDate(new Date().toISOString())}
            </p>
            <p className="mt-1 text-xs leading-5 text-sky-100/70">
              {unread > 0
                ? `${unread} nouveau${unread > 1 ? 'x' : ''} message${unread > 1 ? 's' : ''} à traiter. Les dernières demandes arrivent du formulaire de contact.`
                : 'Aucun nouveau message. Le site est à jour et les documents publiés sont accessibles.'}
            </p>
          </div>
          <Link
            to="/admin/parametres"
            className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            Configurer le site
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Messages non lus"
          value={unread}
          detail={`${database.messages.length} messages au total`}
          icon={<Inbox className="size-5" aria-hidden="true" />}
          tone="amber"
        />
        <StatCard
          label="Documents publiés"
          value={publishedDocuments.length}
          detail={`${database.documents.length} documents au catalogue`}
          icon={<FolderOpen className="size-5" aria-hidden="true" />}
          tone="sky"
        />
        <StatCard
          label="Téléchargements"
          value={downloads}
          detail="Cumul des documents de l’intranet"
          icon={<Download className="size-5" aria-hidden="true" />}
          tone="teal"
        />
        <StatCard
          label="Comptes actifs"
          value={activeUsers}
          detail={`${openSessions} rentrée${openSessions > 1 ? 's' : ''} ouverte${openSessions > 1 ? 's' : ''}`}
          icon={<Users className="size-5" aria-hidden="true" />}
          tone="violet"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <Panel
          title="Derniers messages"
          description="Demandes reçues depuis le formulaire de contact."
          actions={
            <Link
              to="/admin/messages"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
            >
              Tout voir
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          }
        >
          <div className="flex flex-col divide-y divide-brand-line">
            {recentMessages.map((message) => (
              <Link
                key={message.id}
                to="/admin/messages"
                className="group flex items-start gap-3 py-3 first:pt-0 last:pb-0"
              >
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[11px] font-bold text-slate-600">
                  {initials(message.nom)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-ink group-hover:text-sky-700">
                      {message.nom}
                    </p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${messageStatusStyles[message.statut]}`}
                    >
                      {message.statut}
                    </span>
                    <span className="ml-auto text-[10px] text-slate-400">
                      {formatRelative(message.recuLe)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-brand-muted">{message.sujet}</p>
                  <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">{message.message}</p>
                </div>
              </Link>
            ))}
          </div>
        </Panel>

        <Panel
          title="Répartition des documents"
          description="Par catégorie, tous statuts confondus."
        >
          <div className="flex flex-col gap-3">
            {categoryOrder.map((category) => {
              const count = database.documents.filter(
                (document) => document.categorie === category,
              ).length

              return (
                <div key={category} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink">{documentCategoryLabels[category]}</span>
                    <span className="text-brand-muted">{count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sky-500 to-teal-500"
                      style={{ width: `${Math.round((count / maxCategory) * 100)}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-2 rounded-xl bg-slate-50 p-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-ink">
              <TrendingUp className="size-4 text-teal-600" aria-hidden="true" />
              {publishedDocuments.length} documents visibles par les apprenants
            </p>
            <p className="mt-1 text-[11px] leading-5 text-brand-muted">
              La visibilité est contrôlée rôle par rôle depuis la page Documents.
            </p>
          </div>
        </Panel>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel
          title="Prochaines rentrées"
          description="Sessions publiées sur le site public."
          actions={
            <Link
              to="/admin/contenus"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
            >
              Gérer
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          }
        >
          <div className="flex flex-col gap-2">
            {upcomingSessions.map((session) => {
              const formation = database.formations.find(
                (item) => item.slug === session.formationSlug,
              )
              const status = sessionStatusStyles[session.statut]

              return (
                <div
                  key={session.id}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-brand-line/70 p-3"
                >
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                    <CalendarDays className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink">
                      {formation?.shortTitle ?? session.label}
                    </p>
                    <p className="text-[11px] text-brand-muted">
                      {formatDate(session.date)} · {session.mode} · {session.inscrits}/
                      {session.places} inscrits
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${status.className}`}
                  >
                    {status.label}
                  </span>
                </div>
              )
            })}
          </div>
        </Panel>

        <Panel
          title="Activité récente"
          description="Journal des actions du back-office."
          actions={
            <Link
              to="/admin/historique"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
            >
              Historique
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          }
        >
          <ol className="flex flex-col gap-3">
            {recentJournal.map((entry) => (
              <li key={entry.id} className="flex gap-3">
                <span
                  className={[
                    'mt-1 size-2 shrink-0 rounded-full',
                    entry.statut === 'echec' ? 'bg-rose-500' : 'bg-teal-500',
                  ].join(' ')}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-ink">{entry.action}</p>
                  <p className="truncate text-[11px] text-brand-muted">{entry.cible}</p>
                  <p className="text-[10px] text-slate-400">
                    {entry.acteurNom} · {formatRelative(entry.creeLe)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-auto flex flex-wrap gap-2 border-t border-brand-line pt-3">
            <Badge variant="outline">
              <FileText className="size-3" aria-hidden="true" />
              {database.formations.length} formations
            </Badge>
            <Badge variant="success">{database.equipe.length} membres d’équipe</Badge>
            <Badge variant="muted">{database.medias.length} médias</Badge>
          </div>
        </Panel>
      </div>
    </div>
  )
}
