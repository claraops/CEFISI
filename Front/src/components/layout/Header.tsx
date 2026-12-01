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
    'border-b-2 px-1 py-5 text-sm font-medium transition-colors',
    isActive
      ? 'border-primary text-primary'
      : 'border-transparent text-brand-ink hover:text-primary',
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
          'sticky top-0 z-50 border-b border-brand-line bg-white transition-shadow',
          isScrolled ? 'shadow-soft' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <div className="border-b border-brand-line bg-brand-surface">
          <Container className="flex min-h-9 flex-wrap items-center justify-between gap-x-6 gap-y-1 py-1.5 text-xs text-brand-muted">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <a
                href={`tel:${settings.telephone.replace(/\s/g, '')}`}
                className="hover:text-primary"
              >
                {settings.telephone}
              </a>
              <a href={`mailto:${settings.email}`} className="hidden hover:text-primary sm:inline">
                {settings.email}
              </a>
            </div>
            <span>{settings.adresse}</span>
          </Container>
        </div>

        <Container className="flex items-center gap-6">
          <Link
            to="/"
            className="shrink-0 py-3"
            aria-label="CEFISI, revenir à l'accueil"
            onClick={closeMenu}
          >
            <img src={assets.logo} alt="CEFISI" className="h-10 w-auto object-contain md:h-11" />
          </Link>

          <nav
            className="hidden flex-1 items-center gap-6 lg:flex"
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
                        'flex items-center gap-1 border-b-2 px-1 py-5 text-sm font-medium transition-colors',
                        isFormationsActive
                          ? 'border-primary text-primary'
                          : 'border-transparent text-brand-ink hover:text-primary',
                      ].join(' ')}
                    >
                      {item.label}
                      <ChevronDown
                        className={[
                          'size-3.5 transition-transform',
                          isFormationsOpen ? 'rotate-180' : '',
                        ].join(' ')}
                        aria-hidden="true"
                      />
                    </button>

                    {isFormationsOpen ? (
                      <div
                        id="formations-menu"
                        className="absolute top-full left-0 w-[340px] border border-brand-line bg-white shadow-soft"
                      >
                        <p className="px-4 pt-3 pb-1 text-xs font-medium text-brand-muted">
                          Parcours
                        </p>
                        <ul className="pb-2">
                          {formations.map((formation) => (
                            <li key={formation.slug}>
                              <Link
                                to={`/formations/${formation.slug}`}
                                onClick={closeFormations}
                                className="block px-4 py-2 hover:bg-brand-surface"
                              >
                                <span className="block text-sm font-medium text-ink">
                                  {formation.shortTitle}
                                </span>
                                <span className="block text-xs text-brand-muted">
                                  {formation.levelBadge}, {formation.durationBadge}
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                        <Link
                          to="/formations"
                          onClick={closeFormations}
                          className="block border-t border-brand-line px-4 py-3 text-sm font-medium text-primary hover:bg-brand-surface"
                        >
                          Tout le catalogue
                        </Link>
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
              className="inline-flex size-9 items-center justify-center rounded border border-transparent text-brand-ink hover:border-brand-line hover:text-primary"
              aria-label="Rechercher sur le site"
            >
              <Search className="size-4" aria-hidden="true" />
            </button>
            <Link
              to={accountHref}
              className="text-sm font-medium text-brand-ink hover:text-primary"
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
              className="inline-flex size-10 items-center justify-center rounded border border-brand-line text-brand-ink"
              aria-label="Rechercher sur le site"
            >
              <Search className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="inline-flex size-10 items-center justify-center rounded border border-brand-line text-brand-ink"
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
              <Link to="/contact" className="hover:underline">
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
            <Container className="flex flex-col gap-5 py-5">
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
                          'border-b border-brand-line py-3 text-base font-medium',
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
                <p className="text-xs font-medium text-brand-muted">Formations</p>
                <div className="mt-2 flex flex-col">
                  {formations.map((formation) => (
                    <Link
                      key={formation.slug}
                      to={`/formations/${formation.slug}`}
                      onClick={closeMenu}
                      className="border-b border-brand-line py-2 text-sm font-medium text-brand-ink"
                    >
                      {formation.shortTitle}
                    </Link>
                  ))}
                  <Link
                    to="/formations"
                    onClick={closeMenu}
                    className="py-2 text-sm font-medium text-primary"
                  >
                    Tout le catalogue
                  </Link>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <ButtonLink
                  to={accountHref}
                  variant="secondary"
                  fullWidth
                  onClick={closeMenu}
                >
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
