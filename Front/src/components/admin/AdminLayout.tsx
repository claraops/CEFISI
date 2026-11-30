import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import {
  BookOpen,
  ExternalLink,
  FileText,
  FolderOpen,
  GraduationCap,
  History,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Users,
  UsersRound,
  X,
} from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { assets } from '@/config/assets'
import { landingForRole, useAuth } from '@/lib/auth/AuthProvider'
import { useDatabase } from '@/lib/db/useDatabase'
import { roleLabels } from '@/lib/db/types'
import { initials } from '@/lib/format'
import { ScrollToTop } from '@/components/layout/ScrollToTop'
import { Container } from '@/components/ui/Container'

type NavItem = {
  label: string
  to: string
  icon: ReactNode
  end?: boolean
  badge?: number
}

function buildNavItems(variant: 'admin' | 'intranet', isSuperAdmin: boolean, unread: number): NavItem[] {
  if (variant === 'intranet') {
    return [
      { label: 'Mon espace', to: '/intranet', icon: <LayoutDashboard className="size-4" />, end: true },
      { label: 'Mes documents', to: '/intranet/documents', icon: <FolderOpen className="size-4" /> },
      { label: 'Catalogue de formations', to: '/formations', icon: <GraduationCap className="size-4" /> },
      { label: 'Annuaire de l’équipe', to: '/equipe', icon: <UsersRound className="size-4" /> },
    ]
  }

  return [
    { label: 'Vue d’ensemble', to: '/admin', icon: <LayoutDashboard className="size-4" />, end: true },
    { label: 'Contenus', to: '/admin/contenus', icon: <FileText className="size-4" /> },
    { label: 'Documents', to: '/admin/documents', icon: <FolderOpen className="size-4" /> },
    {
      label: 'Messages',
      to: '/admin/messages',
      icon: <Inbox className="size-4" />,
      badge: unread,
    },
    { label: 'Utilisateurs', to: '/admin/utilisateurs', icon: <Users className="size-4" /> },
    { label: 'Équipe', to: '/admin/equipe', icon: <UsersRound className="size-4" /> },
    { label: 'Médias', to: '/admin/medias', icon: <ImageIcon className="size-4" /> },
    { label: 'Paramètres', to: '/admin/parametres', icon: <Settings className="size-4" /> },
    ...(isSuperAdmin
      ? [{ label: 'Historique', to: '/admin/historique', icon: <History className="size-4" /> }]
      : []),
  ]
}

function navClassName({ isActive }: { isActive: boolean }) {
  return [
    'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
    isActive
      ? 'bg-white/10 text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]'
      : 'text-white/60 hover:bg-white/5 hover:text-white',
  ].join(' ')
}

function SidebarContent({
  variant,
  onNavigate,
}: {
  variant: 'admin' | 'intranet'
  onNavigate?: () => void
}) {
  const { user, logout } = useAuth()
  const database = useDatabase()

  if (!user) {
    return null
  }

  const unread = database.messages.filter((message) => message.statut === 'nouveau').length
  const navItems = buildNavItems(variant, user.role === 'super_admin', unread)
  const isIntranet = variant === 'intranet'

  return (
    <div className="flex h-full flex-col gap-6 p-5">
      <Link
        to={landingForRole(user.role)}
        onClick={onNavigate}
        className="flex items-center gap-3 rounded-xl"
        aria-label={isIntranet ? 'Intranet CEFISI, accueil' : 'Administration CEFISI, accueil'}
      >
        <span className="rounded-xl bg-white p-1.5 shadow">
          <img src={assets.logo} alt="CEFISI" className="h-7 w-auto object-contain" />
        </span>
        <span>
          <span className="block text-sm font-bold text-white">
            {isIntranet ? 'Intranet' : 'Administration'}
          </span>
          <span className="block text-[10px] font-semibold tracking-[0.18em] text-sky-300 uppercase">
            CEFISI
          </span>
        </span>
      </Link>

      <nav className="flex flex-1 flex-col gap-1" aria-label="Navigation de l’espace sécurisé">
        <p className="px-3 pb-2 text-[10px] font-bold tracking-[0.18em] text-white/35 uppercase">
          {isIntranet ? 'Mon parcours' : 'Pilotage'}
        </p>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={navClassName}
            onClick={onNavigate}
          >
            <span className="text-white/45 transition group-hover:text-sky-300">{item.icon}</span>
            <span className="flex-1">{item.label}</span>
            {item.badge ? (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                {item.badge}
              </span>
            ) : null}
          </NavLink>
        ))}
      </nav>

      <div className="flex flex-col gap-3 border-t border-white/10 pt-4">
        <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-teal-400 text-xs font-bold text-ink">
            {initials(`${user.prenom} ${user.nom}`)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-white">
              {user.prenom} {user.nom}
            </p>
            <p className="truncate text-[10px] text-sky-200/70">{roleLabels[user.role]}</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Link
            to="/"
            onClick={onNavigate}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[11px] font-semibold text-white/55 transition hover:bg-white/5 hover:text-white"
          >
            <ExternalLink className="size-3.5" aria-hidden="true" />
            Voir le site
          </Link>
          <button
            type="button"
            onClick={logout}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[11px] font-semibold text-white/55 transition hover:bg-rose-500/15 hover:text-rose-200"
          >
            <LogOut className="size-3.5" aria-hidden="true" />
            Déconnexion
          </button>
        </div>
      </div>
    </div>
  )
}

export function AdminLayout({ variant }: { variant: 'admin' | 'intranet' }) {
  const [isOpen, setIsOpen] = useState(false)
  const { user, logout } = useAuth()
  const location = useLocation()

  useEffect(() => {
    setIsOpen(false)
  }, [location.pathname])

  const displayName = user ? `${user.prenom} ${user.nom}` : ''

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <ScrollToTop />

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col bg-ink lg:flex">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-20" aria-hidden="true" />
        <div className="relative flex h-full flex-col">
          <SidebarContent variant={variant} />
        </div>
      </aside>

      {isOpen ? (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
            aria-label="Fermer le menu"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-ink shadow-2xl">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 z-10 inline-flex size-8 items-center justify-center rounded-lg text-white/60 transition hover:bg-white/10 hover:text-white"
              aria-label="Fermer le menu"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
            <SidebarContent variant={variant} onNavigate={() => setIsOpen(false)} />
          </div>
        </div>
      ) : null}

      <div className="flex min-h-screen flex-1 flex-col lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-brand-line bg-white/90 backdrop-blur-xl">
          <Container className="flex max-w-none items-center gap-3 py-3">
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="inline-flex size-10 items-center justify-center rounded-xl border border-brand-line text-ink transition hover:bg-slate-100 lg:hidden"
              aria-label="Ouvrir le menu"
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>

            <div className="hidden items-center gap-2 text-xs text-brand-muted sm:flex">
              <BookOpen className="size-4 text-sky-600" aria-hidden="true" />
              <span className="font-semibold text-ink">
                {variant === 'intranet' ? 'Espace apprenant' : 'Back-office'}
              </span>
              <span className="text-slate-300">/</span>
              <span>{variant === 'intranet' ? 'Intranet CEFISI' : 'Administration CEFISI'}</span>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <Link
                to="/"
                className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-brand-muted transition hover:bg-slate-100 hover:text-ink sm:inline-flex"
              >
                <ExternalLink className="size-3.5" aria-hidden="true" />
                Site public
              </Link>

              <div className="flex items-center gap-2 rounded-xl border border-brand-line bg-white py-1 pr-1 pl-3">
                <span className="hidden text-right sm:block">
                  <span className="block text-xs font-bold text-ink">{displayName}</span>
                  <span className="block text-[10px] text-brand-muted">
                    {user ? roleLabels[user.role] : ''}
                  </span>
                </span>
                <span className="inline-flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-teal-500 text-[11px] font-bold text-white">
                  {initials(displayName)}
                </span>
              </div>

              <button
                type="button"
                onClick={logout}
                className="inline-flex size-10 items-center justify-center rounded-xl border border-brand-line text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                aria-label="Se déconnecter"
                title="Se déconnecter"
              >
                <LogOut className="size-4" aria-hidden="true" />
              </button>
            </div>
          </Container>
        </header>

        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6">
            <Outlet />
          </div>
        </main>

        <footer className="border-t border-brand-line bg-white px-4 py-4 text-center text-[11px] text-slate-400 md:px-8">
          CEFISI · {variant === 'intranet' ? 'Intranet' : 'Administration'} — données de
          démonstration persistées localement, prêtes à être connectées à l’API.
        </footer>
      </div>
    </div>
  )
}
