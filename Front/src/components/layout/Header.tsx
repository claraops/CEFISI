import { useEffect, useRef, useState } from 'react'
import { ChevronDown, LogOut, Mail, MapPin, Menu, Phone, Search, UserRound, X } from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { assets } from '@/config/assets'
import { env } from '@/config/env'
import { navigation } from '@/data/home'
import { landingForRole, useAuth } from '@/lib/auth/AuthProvider'
import { useSiteSettings } from '@/lib/siteSettings'
import { usePublishedTrainings } from '@/lib/trainings'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SiteSearch } from '@/components/layout/SiteSearch'

const navLinkBase =
  'relative flex items-center py-6 text-sm font-semibold transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-200 hover:after:scale-x-100'

function navLinkClassName({ isActive }: { isActive: boolean }) {
  return [
    navLinkBase,
    isActive ? 'text-primary after:scale-x-100' : 'text-brand-ink hover:text-primary',
  ].join(' ')
}

export function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [isFormationsOpen, setIsFormationsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const settings = useSiteSettings()
  const formations = usePublishedTrainings().data ?? []
  const { user, logout } = useAuth()

  useEffect(() => {
    setIsOpen(false)
    setIsFormationsOpen(false)
    setIsSearchOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
        setIsFormationsOpen(false)
        setIsSearchOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 8)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!isFormationsOpen) {
      return
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsFormationsOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [isFormationsOpen])

  const closeMenu = () => setIsOpen(false)
  const closeFormations = () => setIsFormationsOpen(false)
  const accountHref = user ? landingForRole(user.role) : '/admin/login'
  const accountLabel = user
    ? user.role === 'super_admin' || user.role === 'admin'
      ? 'Administration'
      : 'Mon espace'
    : 'Connexion'
  const isFormationsActive = location.pathname.startsWith('/formations')

  return (
    <>
      <header className="sticky top-0 z-50 bg-white">
        <div
          className={[
            'overflow-hidden bg-ink transition-all duration-300',
            isScrolled ? 'max-h-0 opacity-0' : 'max-h-16 opacity-100',
          ].join(' ')}
        >
          <div className="border-b border-white/10">
            <Container className="flex min-h-9 flex-wrap items-center justify-between gap-x-6 gap-y-1 py-1.5 text-xs text-white/65">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                <a
                  href={`tel:${settings.telephone.replace(/\s/g, '')}`}
                  className="inline-flex items-center gap-1.5 font-medium text-white/80 transition-colors hover:text-white"
                >
                  <Phone className="size-3.5" aria-hidden="true" />
                  {settings.telephone}
                </a>
                <a
                  href={`mailto:${settings.email}`}
                  className="hidden items-center gap-1.5 transition-colors hover:text-white sm:inline-flex"
                >
                  <Mail className="size-3.5" aria-hidden="true" />
                  {settings.email}
                </a>
              </div>
              <div className="flex items-center gap-5">
                <span className="hidden items-center gap-1.5 md:inline-flex">
                  <MapPin className="size-3.5" aria-hidden="true" />
                  {settings.adresse}
                </span>
                <Link
                  to="/contact"
                  className="font-semibold text-white transition-colors hover:text-white/80"
                >
                  Réunions d’information
                </Link>
              </div>
            </Container>
          </div>
        </div>

        <div
          className={[
            'border-b bg-white transition-shadow duration-200',
            isScrolled ? 'border-brand-line shadow-card' : 'border-brand-line',
          ].join(' ')}
        >
          <Container className="flex items-center gap-8">
            <Link
              to="/"
              className="shrink-0 py-3"
              aria-label="CEFISI, revenir à l'accueil"
              onClick={closeMenu}
            >
              <img
                src={assets.logo}
                alt="CEFISI"
                className={[
                  'w-auto object-contain transition-all duration-200',
                  isScrolled ? 'h-9 md:h-10' : 'h-10 md:h-12',
                ].join(' ')}
              />
            </Link>

            <nav
              className="hidden flex-1 items-center gap-8 lg:flex"
              aria-label="Navigation principale"
            >
              {navigation.map((item) => {
                if (item.to === '/formations') {
                  return (
                    <div key={item.to} ref={dropdownRef} className="relative">
                      <button
                        type="button"
                        aria-expanded={isFormationsOpen}
                        aria-controls="formations-menu"
                        onClick={() => setIsFormationsOpen((current) => !current)}
                        className={[
                          navLinkBase,
                          'gap-1.5',
                          isFormationsActive
                            ? 'text-primary after:scale-x-100'
                            : 'text-brand-ink hover:text-primary',
                        ].join(' ')}
                      >
                        {item.label}
                        <ChevronDown
                          className={[
                            'size-4 transition-transform duration-150',
                            isFormationsOpen ? 'rotate-180' : '',
                          ].join(' ')}
                          aria-hidden="true"
                        />
                      </button>

                      {isFormationsOpen ? (
                        <div
                          id="formations-menu"
                          className="absolute top-full left-0 z-50 w-[min(700px,calc(100vw-2rem))] overflow-hidden rounded-md border border-brand-line bg-white shadow-lift"
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-[1.5fr_1fr]">
                            <div className="flex flex-col p-2">
                              <p className="px-3 pt-2 pb-1 text-[11px] font-semibold text-brand-muted">
                                {formations.length} parcours certifiants
                              </p>
                              <ul className="flex flex-col">
                                {formations.map((formation) => (
                                  <li key={formation.slug}>
                                    <Link
                                      to={`/formations/${formation.slug}`}
                                      onClick={closeFormations}
                                      className="flex items-start justify-between gap-3 rounded px-3 py-2.5 transition-colors hover:bg-brand-surface"
                                    >
                                      <span className="min-w-0">
                                        <span className="block text-sm font-semibold text-ink">
                                          {formation.shortTitle}
                                        </span>
                                        <span className="mt-0.5 block text-xs text-brand-muted">
                                          {formation.levelBadge}, {formation.durationBadge}
                                        </span>
                                      </span>
                                      <span className="mt-0.5 shrink-0 rounded border border-brand-line bg-white px-2 py-0.5 text-[11px] font-medium text-brand-ink">
                                        {formation.status === 'soon' ? 'Bientôt' : 'Ouverte'}
                                      </span>
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                              <Link
                                to="/formations"
                                onClick={closeFormations}
                                className="mx-1 mt-1 rounded px-3 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-brand-surface"
                              >
                                Tout le catalogue
                              </Link>
                            </div>

                            <div className="flex flex-col justify-between gap-5 bg-ink p-5 text-white">
                              <div>
                                <p className="text-sm font-semibold">Rentrées 2026</p>
                                <p className="mt-1.5 text-sm leading-6 text-white/70">
                                  Les candidatures sont ouvertes. Un entretien permet de valider
                                  votre projet et votre financement.
                                </p>
                              </div>
                              <div className="flex flex-col gap-2.5">
                                <ButtonLink
                                  href={env.candidatureUrl}
                                  variant="light"
                                  size="sm"
                                  fullWidth
                                >
                                  Candidater
                                </ButtonLink>
                                <Link
                                  to="/contact"
                                  onClick={closeFormations}
                                  className="rounded border border-white/30 px-3 py-2 text-center text-xs font-semibold text-white transition-colors hover:bg-white/10"
                                >
                                  Poser une question
                                </Link>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  )
                }

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={navLinkClassName}
                  >
                    {item.label}
                  </NavLink>
                )
              })}
            </nav>

            <div className="ml-auto hidden items-center gap-2 lg:flex">
              <button
                type="button"
                onClick={() => setIsSearchOpen(true)}
                className="inline-flex size-10 items-center justify-center rounded border border-transparent text-brand-ink transition-colors hover:border-brand-line hover:bg-brand-surface hover:text-primary"
                aria-label="Rechercher sur le site"
              >
                <Search className="size-4" aria-hidden="true" />
              </button>
              <Link
                to={accountHref}
                className="inline-flex items-center gap-1.5 rounded px-2.5 py-2 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-surface hover:text-primary"
                title={user ? 'Accéder à mon espace' : 'Accéder à l’espace sécurisé'}
              >
                <UserRound className="size-4" aria-hidden="true" />
                {accountLabel}
              </Link>
              {user ? (
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="inline-flex items-center gap-1.5 rounded px-2.5 py-2 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-surface hover:text-primary"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  Déconnexion
                </button>
              ) : null}
              <ButtonLink href={env.candidatureUrl} size="sm">
                Candidater
              </ButtonLink>
            </div>

            <div className="ml-auto flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => setIsSearchOpen(true)}
                className="inline-flex size-10 items-center justify-center rounded border border-brand-line text-brand-ink"
                aria-label="Rechercher sur le site"
              >
                <Search className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="inline-flex size-10 items-center justify-center rounded border border-brand-line text-brand-ink"
                aria-label={
                  isOpen ? 'Fermer le menu de navigation' : 'Ouvrir le menu de navigation'
                }
                aria-expanded={isOpen}
                aria-controls="mobile-navigation"
                onClick={() => setIsOpen((current) => !current)}
              >
                {isOpen ? (
                  <X className="size-5" aria-hidden="true" />
                ) : (
                  <Menu className="size-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </Container>
        </div>

        {settings.annonceActive && settings.annonceTexte ? (
          <div className="border-b border-brand-line bg-sky-soft">
            <Container className="py-2 text-center text-xs text-sky-deep">
              <Link to="/contact" className="font-medium hover:underline">
                {settings.annonceTexte}
              </Link>
            </Container>
          </div>
        ) : null}

        {isOpen ? (
          <div
            id="mobile-navigation"
            className="max-h-[calc(100vh-5rem)] overflow-y-auto border-b border-brand-line bg-white lg:hidden"
          >
            <Container className="flex flex-col gap-7 py-6">
              <nav className="flex flex-col gap-1" aria-label="Navigation mobile">
                {navigation
                  .filter((item) => item.to !== '/formations')
                  .map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      className={({ isActive }) =>
                        [
                          'rounded px-3 py-3 text-base font-semibold transition-colors',
                          isActive
                            ? 'bg-brand-surface text-primary'
                            : 'text-brand-ink hover:bg-brand-surface',
                        ].join(' ')
                      }
                      onClick={closeMenu}
                    >
                      {item.label}
                    </NavLink>
                  ))}
              </nav>

              <div>
                <p className="px-3 text-sm font-bold text-ink">Formations</p>
                <div className="mt-2 flex flex-col">
                  {formations.map((formation) => (
                    <Link
                      key={formation.slug}
                      to={`/formations/${formation.slug}`}
                      onClick={closeMenu}
                      className="flex items-center justify-between gap-3 border-b border-brand-line px-3 py-2.5 text-sm text-brand-ink transition-colors last:border-b-0 hover:text-primary"
                    >
                      <span className="font-medium">{formation.shortTitle}</span>
                      <span className="shrink-0 text-xs text-brand-muted">
                        {formation.levelBadge}
                      </span>
                    </Link>
                  ))}
                  <Link
                    to="/formations"
                    onClick={closeMenu}
                    className="px-3 py-2.5 text-sm font-semibold text-primary"
                  >
                    Tout le catalogue
                  </Link>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 rounded border border-brand-line bg-brand-surface p-3">
                <ButtonLink to={accountHref} variant="secondary" fullWidth onClick={closeMenu}>
                  {accountLabel}
                </ButtonLink>
                {user ? (
                  <ButtonLink
                    to="/"
                    variant="secondary"
                    fullWidth
                    onClick={() => {
                      closeMenu()
                      void logout()
                    }}
                  >
                    Déconnexion
                  </ButtonLink>
                ) : null}
                <ButtonLink href={env.candidatureUrl} fullWidth onClick={closeMenu}>
                  Candidater
                </ButtonLink>
              </div>

              <div className="flex flex-col gap-2 text-sm text-brand-muted">
                <a
                  href={`tel:${settings.telephone.replace(/\s/g, '')}`}
                  className="inline-flex items-center gap-2 hover:text-primary"
                >
                  <Phone className="size-4" aria-hidden="true" />
                  {settings.telephone}
                </a>
                <a
                  href={`mailto:${settings.email}`}
                  className="inline-flex items-center gap-2 hover:text-primary"
                >
                  <Mail className="size-4" aria-hidden="true" />
                  {settings.email}
                </a>
              </div>
            </Container>
          </div>
        ) : null}
      </header>

      <SiteSearch open={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  )
}
