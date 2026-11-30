import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Download,
  FileText,
  FolderOpen,
  GraduationCap,
  LifeBuoy,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/lib/auth/AuthProvider'
import { dataStore } from '@/lib/db/store'
import { useDatabase } from '@/lib/db/useDatabase'
import { useSessionDocuments } from '@/lib/content'
import {
  documentCategoryLabels,
  roleDescriptions,
  type DocumentRecord,
} from '@/lib/db/types'
import { formatDate, initials } from '@/lib/format'
import { AdminPageHeader, EmptyState, Panel, StatCard } from '@/components/admin/AdminUI'
import { Badge } from '@/components/ui/Badge'
import { Button, ButtonLink } from '@/components/ui/Button'

const categoryTone: Record<DocumentRecord['categorie'], string> = {
  pedagogique: 'bg-sky-100 text-sky-800',
  administratif: 'bg-slate-100 text-slate-700',
  qualite: 'bg-teal-100 text-teal-800',
  entreprise: 'bg-violet-100 text-violet-800',
  orientation: 'bg-amber-100 text-amber-800',
}

export function IntranetHomePage() {
  const { user } = useAuth()
  const database = useDatabase()
  const documents = useSessionDocuments(user?.role)

  const latestDocuments = [...documents]
    .sort((a, b) => b.majLe.localeCompare(a.majLe))
    .slice(0, 4)

  const sessions = [...database.sessions]
    .filter((session) => session.published)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3)

  function handleDownload(document: DocumentRecord) {
    dataStore.incrementDocumentDownload(document.id)

    if (document.url.startsWith('data:')) {
      const link = window.document.createElement('a')
      link.href = document.url
      link.download = document.fichier
      link.click()
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow="Intranet"
        title={`Bonjour ${user?.prenom ?? ''}, bienvenue dans votre espace.`}
        description="Retrouvez vos documents, les prochaines échéances et les ressources de votre parcours."
      />

      <section className="bg-deep relative overflow-hidden rounded-2xl p-5 text-white md:p-7">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-25" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -top-24 right-10 size-72 rounded-full bg-teal-300/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-5 md:flex-row md:items-center">
          <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-teal-400 text-lg font-bold text-ink">
            {initials(`${user?.prenom ?? ''} ${user?.nom ?? ''}`)}
          </span>
          <div className="flex-1">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-bold tracking-[0.14em] text-sky-100 uppercase">
              <Sparkles className="size-3 text-amber-300" aria-hidden="true" />
              {user?.poste ?? 'Membre CEFISI'}
            </p>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-sky-100/80">
              {user ? roleDescriptions[user.role] : ''} Vous avez accès à{' '}
              <strong className="font-bold text-white">{documents.length} documents</strong> mis à
              disposition par l’équipe pédagogique.
            </p>
          </div>
          <ButtonLink to="/intranet/documents" size="sm" variant="inverse" className="w-fit">
            <FolderOpen className="size-4" aria-hidden="true" />
            Mes documents
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </ButtonLink>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Documents accessibles"
          value={documents.length}
          detail="Selon votre profil"
          icon={<FolderOpen className="size-5" aria-hidden="true" />}
          tone="sky"
        />
        <StatCard
          label="Ressources pédagogiques"
          value={documents.filter((document) => document.categorie === 'pedagogique').length}
          detail="Supports et calendriers"
          icon={<BookOpen className="size-5" aria-hidden="true" />}
          tone="teal"
        />
        <StatCard
          label="Prochaines rentrées"
          value={sessions.length}
          detail="Calendrier public"
          icon={<CalendarDays className="size-5" aria-hidden="true" />}
          tone="amber"
        />
        <StatCard
          label="Formations au catalogue"
          value={database.formations.filter((formation) => formation.published).length}
          detail="Parcours publiés"
          icon={<GraduationCap className="size-5" aria-hidden="true" />}
          tone="violet"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] xl:items-start">
        <Panel
          title="Derniers documents ajoutés"
          description="Les ressources les plus récemment mises à jour pour votre rôle."
          actions={
            <Link
              to="/intranet/documents"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
            >
              Tout voir
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          }
        >
          {latestDocuments.length === 0 ? (
            <EmptyState
              icon={<FolderOpen className="size-6" aria-hidden="true" />}
              title="Aucun document pour le moment"
              description="Les documents publiés pour votre profil apparaîtront ici. Contactez l’administration si une ressource vous manque."
            />
          ) : (
            <ul className="flex flex-col divide-y divide-brand-line">
              {latestDocuments.map((document) => (
                <li key={document.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-50 to-teal-50 text-sky-700">
                    <FileText className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-ink">{document.titre}</p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${categoryTone[document.categorie]}`}
                      >
                        {documentCategoryLabels[document.categorie]}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-xs text-brand-muted">
                      {document.description}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {document.taille} · mis à jour le {formatDate(document.majLe)}
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleDownload(document)}
                    className="shrink-0"
                  >
                    <Download className="size-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Télécharger</span>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <div className="flex flex-col gap-5">
          <Panel title="Prochaines échéances" description="Rentrées publiées sur le site.">
            <ul className="flex flex-col gap-2">
              {sessions.map((session) => {
                const formation = database.formations.find(
                  (item) => item.slug === session.formationSlug,
                )

                return (
                  <li
                    key={session.id}
                    className="flex items-center gap-3 rounded-xl border border-brand-line/70 p-3"
                  >
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                      <CalendarDays className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-ink">
                        {formation?.shortTitle ?? session.label}
                      </p>
                      <p className="text-[11px] text-brand-muted">
                        {formatDate(session.date)} · {session.mode}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </Panel>

          <Panel title="Besoin d’aide ?" description="L’équipe CEFISI reste disponible.">
            <ul className="flex flex-col gap-2 text-sm text-brand-muted">
              <li className="flex gap-2.5">
                <LifeBuoy className="mt-0.5 size-4 shrink-0 text-sky-600" aria-hidden="true" />
                <span>
                  Une question sur un document ou votre parcours ? Écrivez à{' '}
                  <a
                    href={`mailto:${database.parametres.email}`}
                    className="font-semibold text-sky-700 hover:underline"
                  >
                    {database.parametres.email}
                  </a>
                  .
                </span>
              </li>
              <li className="flex gap-2.5">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-teal-600" aria-hidden="true" />
                <span>
                  Vos accès sont limités aux documents autorisés pour le rôle «{' '}
                  {user?.role === 'etudiant' ? 'Étudiant' : 'Enseignant'} ».
                </span>
              </li>
            </ul>
            <div className="flex flex-wrap gap-2">
              <ButtonLink to="/contact" size="sm" variant="secondary">
                Contacter l’équipe
              </ButtonLink>
              <ButtonLink to="/formations" size="sm" variant="ghost">
                Catalogue
              </ButtonLink>
            </div>
          </Panel>

          <div className="rounded-2xl border border-brand-line bg-white p-4">
            <div className="flex flex-wrap gap-2">
              <Badge variant="success">Espace sécurisé</Badge>
              <Badge variant="muted">{user?.email}</Badge>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
