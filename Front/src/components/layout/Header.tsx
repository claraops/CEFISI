import { useEffect, useState } from 'react'
import { ArrowRight, Menu, X } from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { assets } from '@/config/assets'
import { env } from '@/config/env'
import { navigation } from '@/data/home'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'

function navLinkClassName({ isActive }: { isActive: boolean }) {
  return [
    'relative py-2 text-sm leading-5 font-medium transition-colors',
    isActive ? 'text-primary' : 'text-base-content hover:text-primary',
    'after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:rounded-full after:bg-primary after:transition-transform after:duration-200',
    isActive ? 'after:scale-x-100' : 'after:scale-x-0',
  ].join(' ')
}

function mobileNavLinkClassName({ isActive }: { isActive: boolean }) {
  return [
    'rounded-[4px] px-3 py-3 text-base font-medium transition-colors',
    isActive ? 'bg-base-200 text-primary' : 'text-base-content hover:bg-base-200',
  ].join(' ')
}

export function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const location = useLocation()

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

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-base-100/95 backdrop-blur">
      <Container className="flex items-center gap-6 py-2 lg:py-3">
        <Link
          to="/"
          className="shrink-0 rounded-[4px]"
          aria-label="CEFISI, revenir à l'accueil"
          onClick={closeMenu}
        >
          <img
            src={assets.logo}
            alt="CEFISI"
            className="h-12 w-[96px] object-contain lg:h-[60px] lg:w-[120px]"
          />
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

        <div className="ml-auto hidden items-center gap-3 lg:flex">
          <ButtonLink
            href="https://www.cefisi.com/wp-login.php"
            variant="secondary"
            size="sm"
            title="Accéder à l'espace membres actuel"
          >
            Connexion
          </ButtonLink>
          <ButtonLink href={env.candidatureUrl}>
            Candidater
            <ArrowRight className="size-4" aria-hidden="true" />
          </ButtonLink>
        </div>

        <button
          type="button"
          className="ml-auto inline-flex size-11 items-center justify-center rounded-[4px] border border-base-content text-base-content transition hover:bg-base-200 lg:hidden"
          aria-label={isOpen ? 'Fermer le menu de navigation' : 'Ouvrir le menu de navigation'}
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
          onClick={() => setIsOpen((current) => !current)}
        >
          {isOpen ? (
            <X className="size-6" aria-hidden="true" />
          ) : (
            <Menu className="size-6" aria-hidden="true" />
          )}
        </button>
      </Container>

      {isOpen ? (
        <div id="mobile-navigation" className="border-t border-line bg-base-100 lg:hidden">
          <Container className="py-4">
            <nav className="flex flex-col gap-1" aria-label="Navigation mobile">
              {navigation.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={mobileNavLinkClassName}
                  onClick={closeMenu}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="mt-4 grid gap-2">
              <ButtonLink
                href="https://www.cefisi.com/wp-login.php"
                variant="secondary"
                fullWidth
                title="Accéder à l'espace membres actuel"
                onClick={closeMenu}
              >
                Connexion
              </ButtonLink>
              <ButtonLink href={env.candidatureUrl} fullWidth onClick={closeMenu}>
                Candidater
                <ArrowRight className="size-4" aria-hidden="true" />
              </ButtonLink>
            </div>
          </Container>
        </div>
      ) : null}
    </header>
  )
}
