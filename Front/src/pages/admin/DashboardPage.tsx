import { CalendarDays, FolderOpen, History, Inbox, ShieldAlert, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AdminPageHeader, EmptyState, Panel, StatCard } from '@/components/admin/AdminUI'
import { AsyncBoundary } from '@/components/ui/AsyncBoundary'
import { ButtonLink } from '@/components/ui/Button'
import { useAuth } from '@/lib/auth/AuthProvider'
import { labelOfAction } from '@/lib/audit'
import { useDashboard } from '@/lib/dashboard'
import { formatDate, formatRelative } from '@/lib/format'
import { sessionStatusLabel } from '@/lib/home'

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Chargement du tableau de bord">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="skeleton h-24 w-full" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="skeleton h-64 w-full" />
        <div className="skeleton h-64 w-full" />
      </div>
    </div>
  )
}

export function DashboardPage() {
  const { user } = useAuth()
  const state = useDashboard()

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title={`Bonjour ${user?.prenom ?? ''}, voici l’essentiel du CEFISI.`}
        description="Suivez l’activité du site, les documents déposés et les demandes reçues."
        actions={
          <>
            <ButtonLink to="/admin/documents" variant="secondary" size="sm">
              <FolderOpen className="size-4" aria-hidden="true" />
              Ajouter un document
            </ButtonLink>
            <ButtonLink to="/admin/messages" size="sm">
              <Inbox className="size-4" aria-hidden="true" />
              Boîte de réception
            </ButtonLink>
          </>
        }
      />

      <AsyncBoundary
        state={state}
        skeleton={<DashboardSkeleton />}
        errorMessage="Le tableau de bord n’a pas pu être chargé."
      >
        {(data) => (
          <>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Messages non lus"
                value={data.unreadMessages}
                detail={data.unreadMessages > 0 ? 'À traiter' : 'Boîte de réception à jour'}
                icon={<Inbox className="size-5" aria-hidden="true" />}
              />
              <StatCard
                label="Utilisateurs actifs"
                value={data.activeUsers}
                detail="Comptes pouvant se connecter"
                icon={<Users className="size-5" aria-hidden="true" />}
              />
              <StatCard
                label="Comptes bloqués"
                value={data.blockedUsers}
                detail={data.blockedUsers > 0 ? 'Voir Utilisateurs pour les débloquer' : 'Aucun blocage en cours'}
                icon={<ShieldAlert className="size-5" aria-hidden="true" />}
              />
              <StatCard
                label="Documents déposés"
                value={data.documents}
                detail={`${data.publishedDocuments} publié${data.publishedDocuments > 1 ? 's' : ''}`}
                icon={<FolderOpen className="size-5" aria-hidden="true" />}
              />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <Panel title="Prochaines rentrées" description="Les sessions publiées à venir.">
                {data.upcomingSessions.length === 0 ? (
                  <EmptyState
                    icon={<CalendarDays className="size-5" aria-hidden="true" />}
                    title="Aucune rentrée à venir"
                    description="Les rentrées publiées apparaîtront ici. Ajoutez-en depuis la page Contenus."
                    action={
                      <ButtonLink to="/admin/contenus" variant="secondary" size="sm">
                        Gérer les rentrées
                      </ButtonLink>
                    }
                  />
                ) : (
                  <ul className="menu w-full p-0">
                    {data.upcomingSessions.map((session) => (
                      <li key={session.id}>
                        <Link to="/admin/contenus" className="flex items-center justify-between gap-3">
                          <span className="flex min-w-0 flex-col">
                            <span className="truncate text-sm font-semibold">{session.training.title}</span>
                            <span className="text-xs opacity-70">
                              {formatDate(session.startDate)}
                              {session.location ? `, ${session.location}` : ''}
                            </span>
                          </span>
                          <span className="badge badge-soft badge-sm shrink-0">{sessionStatusLabel(session.status)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>

              <Panel title="Dernières modifications" description="Les derniers événements du journal.">
                {data.recentActivity.length === 0 ? (
                  <EmptyState
                    icon={<History className="size-5" aria-hidden="true" />}
                    title="Aucune modification enregistrée"
                    description="Les créations, modifications et suppressions du back-office s’affichent ici."
                  />
                ) : (
                  <>
                    <ul className="menu w-full p-0">
                      {data.recentActivity.map((entry) => (
                        <li key={entry.id}>
                          <Link to="/admin/historique" className="flex items-center justify-between gap-3">
                            <span className="flex min-w-0 flex-col">
                              <span className="truncate text-sm font-semibold">{labelOfAction(entry.action)}</span>
                              <span className="truncate text-xs opacity-70">{entry.actor}</span>
                            </span>
                            <span className="shrink-0 text-xs opacity-70">{formatRelative(entry.createdAt)}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <div className="pt-2">
                      <ButtonLink to="/admin/historique" variant="secondary" size="sm">
                        Voir tout l’historique
                      </ButtonLink>
                    </div>
                  </>
                )}
              </Panel>
            </div>
          </>
        )}
      </AsyncBoundary>
    </div>
  )
}
