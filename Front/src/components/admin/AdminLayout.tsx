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
  LockKeyhole,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Users,
  UsersRound,
  X,
} from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { assets } from '@/config/assets'
import { landingForRole, useAuth } from '@/lib/auth/AuthProvider'
import { useUnreadCount } from '@/lib/messages'
import { roleLabels, type Role } from '@/lib/db/types'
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

function buildNavItems(variant: 'admin' | 'intranet', role: Role, unread: number): NavItem[] {
  const isSuperAdmin = role === 'super_admin'
  if (variant === 'intranet') {
    return [
      {
        label: 'Mon espace',
        to: '/intranet',
        icon: <LayoutDashboard className="size-4" />,
        end: true,
      },
      {
        label: 'Mes documents',
        to: '/intranet/documents',
        icon: <FolderOpen className="size-4" />,
      },
      ...(role === 'enseignant'
        ? [
            {
              label: 'Messages',
              to: '/intranet/messages',
              icon: <Inbox className="size-4" />,
              badge: unread,
            },
          ]
        : []),
      {
        label: 'Catalogue de formations',
        to: '/formations',
        icon: <GraduationCap className="size-4" />,
      },
      { label: 'Annuaire de l’équipe', to: '/equipe', icon: <UsersRound className="size-4" /> },
    ]
  }

  return [
    {
      label: 'Vue d’ensemble',
      to: '/admin',
      icon: <LayoutDashboard className="size-4" />,
      end: true,
    },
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
    { label: 'Rôles et droits', to: '/admin/roles', icon: <ShieldCheck className="size-4" /> },
    ...(isSuperAdmin
      ? [
          { label: 'Configuration du site', to: '/admin/parametres', icon: <Settings className="size-4" /> },
          { label: 'Paramètres et sécurité', to: '/admin/securite', icon: <LockKeyhole className="size-4" /> },
        ]
      : []),
    { label: 'Historique', to: '/admin/historique', icon: <History className="size-4" /> },
  ]
}

function navClassName({ isActive }: { isActive: boolean }) {
  return [
    'group flex items-center gap-2.5 rounded px-2.5 py-1.5 text-[13px] transition-colors',
    isActive
      ? 'bg-white/10 font-medium text-white'
      : 'text-white/65 hover:bg-white/5 hover:text-white',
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
  const location = useLocation()
  const unread = useUnreadCount(user?.role !== 'etudiant' && Boolean(user), location.pathname)

  if (!user) {
    return null
  }
  const navItems = buildNavItems(variant, user.role, unread)
  const isIntranet = variant === 'intranet'

  return (
    <div className="flex h-full flex-col gap-5 p-4">
      <Link
        to={landingForRole(user.role)}
        onClick={onNavigate}
        className="flex items-center gap-2.5"
        aria-label={isIntranet ? 'Intranet CEFISI, accueil' : 'Administration CEFISI, accueil'}
      >
        <span className="rounded-sm bg-white p-1">
          <img src={assets.logo} alt="CEFISI" className="h-6 w-auto object-contain" />
        </span>
        <span>
          <span className="block text-[13px] font-semibold text-white">
            {isIntranet ? 'Intranet' : 'Administration'}
          </span>
          <span className="block text-[11px] text-white/55">CEFISI</span>
        </span>
      </Link>

      <nav className="flex flex-1 flex-col gap-0.5" aria-label="Navigation de l’espace sécurisé">
        <p className="px-2.5 pb-1.5 text-[11px] text-white/40">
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
            <span className="text-white/50">{item.icon}</span>
            <span className="flex-1">{item.label}</span>
            {item.badge ? (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                {item.badge}
              </span>
            ) : null}
          </NavLink>
        ))}
      </nav>

      <div className="flex flex-col gap-2.5 border-t border-white/10 pt-3">
        <Link
          to={isIntranet ? '/intranet/profil' : '/admin/profil'}
          onClick={onNavigate}
          aria-label="Mon profil"
          className="flex items-center gap-2.5 rounded bg-white/5 p-2.5 transition-colors hover:bg-white/10"
        >
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded bg-white/15 text-[11px] font-semibold text-white">
            {initials(`${user.prenom} ${user.nom}`)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-white">
              {user.prenom} {user.nom}
            </p>
            <p className="truncate text-[11px] text-white/55">{roleLabels[user.role]}</p>
          </div>
        </Link>

        <div className="flex items-center gap-1">
          <Link
            to="/"
            onClick={onNavigate}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded px-2 py-2 text-[11px] font-medium text-white/60 transition-colors hover:bg-white/5 hover:text-white"
          >
            <ExternalLink className="size-3.5" aria-hidden="true" />
            Voir le site
          </Link>
          <button
            type="button"
            onClick={logout}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded px-2 py-2 text-[11px] font-medium text-red-300 transition-colors hover:bg-red-500/15 hover:text-red-200"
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
  const unread = useUnreadCount(user?.role !== 'etudiant' && Boolean(user), location.pathname)

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <ScrollToTop />

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-ink lg:flex">
        <div className="flex h-full flex-col">
          <SidebarContent variant={variant} />
        </div>
      </aside>

      {isOpen ? (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-ink/60"
            aria-label="Fermer le menu"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-64 max-w-[85vw] bg-ink">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 z-10 inline-flex size-8 items-center justify-center rounded text-white/60 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Fermer le menu"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
            <SidebarContent variant={variant} onNavigate={() => setIsOpen(false)} />
          </div>
        </div>
      ) : null}

      <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-brand-line bg-white">
          <Container className="flex max-w-[1200px] items-center gap-3 py-2.5">
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="inline-flex size-10 items-center justify-center rounded border border-brand-line text-ink transition-colors hover:bg-slate-100 lg:hidden"
              aria-label="Ouvrir le menu"
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>

            <div className="hidden items-center gap-2 text-xs text-brand-muted sm:flex">
              <BookOpen className="size-4 text-primary" aria-hidden="true" />
              <span className="font-medium text-ink">
                {variant === 'intranet' ? 'Espace apprenant' : 'Back-office'}
              </span>
              <span className="text-slate-300">/</span>
              <span>{variant === 'intranet' ? 'Intranet CEFISI' : 'Administration CEFISI'}</span>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <Link
                to="/"
                className="hidden items-center gap-1.5 rounded px-3 py-2 text-xs font-medium text-brand-muted transition-colors hover:bg-slate-100 hover:text-ink sm:inline-flex"
              >
                <ExternalLink className="size-3.5" aria-hidden="true" />
                Site public
              </Link>

              {variant === 'admin' ? (
                <Link
                  to="/admin/messages"
                  className="relative inline-flex size-10 items-center justify-center rounded border border-brand-line text-brand-muted transition-colors hover:bg-slate-100 hover:text-ink"
                  aria-label={
                    unread > 0 ? `Messages, ${unread} non ${unread > 1 ? 'lus' : 'lu'}` : 'Messages'
                  }
                  title="Messages"
                >
                  <Inbox className="size-4" aria-hidden="true" />
                  {unread > 0 ? (
                    <span className="absolute -top-1.5 -right-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                      {unread > 99 ? '99+' : unread}
                    </span>
                  ) : null}
                </Link>
              ) : null}

              <div className="flex items-center gap-2 rounded border border-brand-line bg-white py-1 pr-1 pl-3">
                <span className="hidden text-right sm:block">
                  <span className="block text-xs font-medium text-ink">{displayName}</span>
                  <span className="block text-[11px] text-brand-muted">
                    {user ? roleLabels[user.role] : ''}
                  </span>
                </span>
                <span className="inline-flex size-8 items-center justify-center rounded bg-primary text-[11px] font-semibold text-white">
                  {initials(displayName)}
                </span>
              </div>

              <button
                type="button"
                onClick={logout}
                className="inline-flex size-10 items-center justify-center rounded border border-red-200 bg-red-50 text-red-600 transition-colors hover:border-red-600 hover:bg-red-600 hover:text-white"
                aria-label="Se déconnecter"
                title="Se déconnecter"
              >
                <LogOut className="size-4" aria-hidden="true" />
              </button>
            </div>
          </Container>
        </header>

        <main className="flex-1 p-4 md:p-6">
          <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5">
            <Outlet />
          </div>
        </main>

        <footer className="border-t border-brand-line bg-white px-4 py-3 text-center text-[11px] text-slate-400 md:px-6">
          CEFISI, {variant === 'intranet' ? 'intranet' : 'administration'}. Données de démonstration
          enregistrées localement, prêtes à être connectées à l’API.
        </footer>
      </div>
    </div>
  )
}
