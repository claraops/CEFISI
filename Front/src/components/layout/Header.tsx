import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { assets } from '@/config/assets'
import { env } from '@/config/env'
import { navigation } from '@/data/home'
import { landingForRole, useAuth } from '@/lib/auth/AuthProvider'
import { useSettings } from '@/lib/content'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'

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
  const location = useLocation()
  const settings = useSettings()
  const { user } = useAuth()

  useEffect(() => {
    setIsOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const closeMenu = () => setIsOpen(false)
  const accountHref = user ? landingForRole(user.role) : '/admin/login'
  const accountLabel = user ? 'Mon espace' : 'Espace pro'

  return (
    <header className="sticky top-0 z-50 border-b border-brand-line bg-white">
      <div className="border-b border-brand-line bg-brand-surface">
        <Container className="flex min-h-9 flex-wrap items-center justify-between gap-x-6 gap-y-1 py-1.5 text-xs text-brand-muted">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <a href={`tel:${settings.telephone.replace(/\s/g, '')}`} className="hover:text-primary">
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
          {navigation.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className={navLinkClassName}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-4 lg:flex">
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

        <button
          type="button"
          className="ml-auto inline-flex size-10 items-center justify-center rounded border border-brand-line text-brand-ink lg:hidden"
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
              {navigation.map((item) => (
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
  )
}
