import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Menu, Search, X } from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { assets } from '@/config/assets'
import { env } from '@/config/env'
import { navigation } from '@/data/home'
import { landingForRole, useAuth } from '@/lib/auth/AuthProvider'
import { usePublishedFormations, useSettings } from '@/lib/content'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SiteSearch } from '@/components/layout/SiteSearch'

function navLinkClassName({ isActive }: { isActive: boolean }) {
  return [
    'relative py-6 text-sm font-semibold transition-colors',
    isActive ? 'text-primary' : 'text-brand-ink hover:text-primary',
  ].join(' ')
}

export function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [isFormationsOpen, setIsFormationsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const settings = useSettings()
  const formations = usePublishedFormations()
  const { user } = useAuth()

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
  const accountLabel = user ? 'Mon espace' : 'Espace pro'
  const isFormationsActive = location.pathname.startsWith('/formations')

  return (
    <>
      <header
        className={[
          'sticky top-0 z-50 border-b bg-white transition-shadow',
          isScrolled ? 'border-brand-line shadow-card' : 'border-transparent',
        ].join(' ')}
      >
        <div className="border-b border-brand-line bg-brand-surface">
          <Container className="flex min-h-9 flex-wrap items-center justify-between gap-x-6 gap-y-1 py-1.5 text-xs text-brand-muted">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <a
                href={`tel:${settings.telephone.replace(/\s/g, '')}`}
                className="font-medium text-brand-ink hover:text-primary"
              >
                {settings.telephone}
              </a>
              <a href={`mailto:${settings.email}`} className="hidden hover:text-primary sm:inline">
                {settings.email}
              </a>
            </div>
            <div className="flex items-center gap-4">
              <span className="hidden md:inline">{settings.adresse}</span>
              <Link to="/contact" className="font-medium text-primary hover:underline">
                Réunions d’information
              </Link>
            </div>
          </Container>
        </div>

        <Container className="flex items-center gap-8">
          <Link
            to="/"
            className="shrink-0 py-3.5"
            aria-label="CEFISI, revenir à l'accueil"
            onClick={closeMenu}
          >
            <img src={assets.logo} alt="CEFISI" className="h-10 w-auto object-contain md:h-12" />
          </Link>

          <nav
            className="hidden flex-1 items-center gap-7 lg:flex"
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
                        'flex items-center gap-1.5 py-6 text-sm font-semibold transition-colors',
                        isFormationsActive
                          ? 'text-primary'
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
                        className="absolute top-full left-0 z-50 w-[min(680px,calc(100vw-2rem))] overflow-hidden rounded-md border border-brand-line bg-white shadow-lift"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-[1.5fr_1fr]">
                          <ul className="flex flex-col p-2">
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
                                  <span className="mt-0.5 shrink-0 rounded bg-brand-surface px-2 py-0.5 text-[11px] font-medium text-brand-ink">
                                    {formation.status === 'soon' ? 'Bientôt' : 'Ouverte'}
                                  </span>
                                </Link>
                              </li>
                            ))}
                          </ul>

                          <div className="flex flex-col justify-between gap-5 bg-ink p-5 text-white">
                            <div>
                              <p className="text-sm font-semibold">Rentrées 2026</p>
                              <p className="mt-1.5 text-sm leading-6 text-white/70">
                                Les candidatures sont ouvertes. Un entretien permet de valider votre
                                projet et votre financement.
                              </p>
                            </div>
                            <div className="flex flex-col gap-2.5">
                              <ButtonLink href={env.candidatureUrl} variant="light" size="sm" fullWidth>
                                Candidater
                              </ButtonLink>
                              <Link
                                to="/formations"
                                onClick={closeFormations}
                                className="rounded border border-white/30 px-3 py-2 text-center text-xs font-semibold text-white transition-colors hover:bg-white/10"
                              >
                                Tout le catalogue
                              </Link>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 border-t border-brand-line px-4 py-2.5 text-xs text-brand-muted">
                          <span>{formations.length} parcours certifiants</span>
                          <Link
                            to="/contact"
                            onClick={closeFormations}
                            className="font-semibold text-primary hover:underline"
                          >
                            Poser une question
                          </Link>
                        </div>
                      </div>
                    ) : null}
                  </div>
                )
              }

              return (
                <NavLink key={item.to} to={item.to} end={item.to === '/'} className={navLinkClassName}>
                  {item.label}
                </NavLink>
              )
            })}
          </nav>

          <div className="ml-auto hidden items-center gap-3 lg:flex">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="inline-flex size-10 items-center justify-center rounded-md border border-transparent text-brand-ink transition-colors hover:border-brand-line hover:bg-brand-surface hover:text-primary"
              aria-label="Rechercher sur le site"
            >
              <Search className="size-4" aria-hidden="true" />
            </button>
            <Link
              to={accountHref}
              className="text-sm font-semibold text-brand-ink transition-colors hover:text-primary"
              title={user ? 'Accéder à mon espace' : 'Accéder à l’espace sécurisé'}
            >
              {accountLabel}
            </Link>
            <ButtonLink href={env.candidatureUrl} size="sm">
              Candidater
            </ButtonLink>
          </div>

          <div className="ml-auto flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="inline-flex size-10 items-center justify-center rounded-md border border-brand-line text-brand-ink"
              aria-label="Rechercher sur le site"
            >
              <Search className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="inline-flex size-10 items-center justify-center rounded-md border border-brand-line text-brand-ink"
              aria-label={isOpen ? 'Fermer le menu de navigation' : 'Ouvrir le menu de navigation'}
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

        {settings.annonceActive && settings.annonceTexte ? (
          <div className="border-t border-brand-line bg-sky-soft">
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
            className="max-h-[calc(100vh-7rem)] overflow-y-auto border-t border-brand-line bg-white lg:hidden"
          >
            <Container className="flex flex-col gap-6 py-6">
              <nav className="flex flex-col" aria-label="Navigation mobile">
                {navigation
                  .filter((item) => item.to !== '/formations')
                  .map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      className={({ isActive }) =>
                        [
                          'border-b border-brand-line py-3.5 text-base font-semibold',
                          isActive ? 'text-primary' : 'text-brand-ink',
                        ].join(' ')
                      }
                      onClick={closeMenu}
                    >
                      {item.label}
                    </NavLink>
                  ))}
              </nav>

              <div>
                <p className="text-sm font-semibold text-ink">Formations</p>
                <div className="mt-2 flex flex-col">
                  {formations.map((formation) => (
                    <Link
                      key={formation.slug}
                      to={`/formations/${formation.slug}`}
                      onClick={closeMenu}
                      className="flex items-center justify-between gap-3 border-b border-brand-line py-2.5 text-sm text-brand-ink"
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
                    className="py-2.5 text-sm font-semibold text-primary"
                  >
                    Tout le catalogue
                  </Link>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <ButtonLink to={accountHref} variant="secondary" fullWidth onClick={closeMenu}>
                  {accountLabel}
                </ButtonLink>
                <ButtonLink href={env.candidatureUrl} fullWidth onClick={closeMenu}>
                  Candidater
                </ButtonLink>
              </div>
            </Container>
          </div>
        ) : null}
      </header>

      <SiteSearch open={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  )
}
