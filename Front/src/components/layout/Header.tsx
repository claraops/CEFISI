import { useEffect, useState } from 'react'
import { ArrowRight, GraduationCap, LayoutDashboard, LogIn, Mail, Menu, Phone, X } from 'lucide-react'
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
    'relative rounded-full px-3.5 py-2 text-sm leading-5 font-semibold transition-colors',
    isActive
      ? 'bg-sky-50 text-sky-700'
      : 'text-brand-ink/80 hover:bg-slate-100 hover:text-brand-ink',
  ].join(' ')
}

function mobileNavLinkClassName({ isActive }: { isActive: boolean }) {
  return [
    'flex items-center justify-between rounded-xl px-4 py-3 text-base font-semibold transition-colors',
    isActive ? 'bg-sky-50 text-sky-700' : 'text-brand-ink hover:bg-slate-100',
  ].join(' ')
}

export function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const location = useLocation()
  const settings = useSettings()
  const { user } = useAuth()

  useEffect(() => {
    setIsOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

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
    <header className="sticky top-0 z-50">
      <div className="bg-ink text-white">
        <Container className="flex min-h-9 flex-wrap items-center justify-between gap-x-6 gap-y-1 py-1.5 text-[11px] sm:text-xs">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-white/80">
            <a
              href={`tel:${settings.telephone.replace(/\s/g, '')}`}
              className="inline-flex items-center gap-1.5 transition hover:text-white"
            >
              <Phone className="size-3.5" aria-hidden="true" />
              {settings.telephone}
            </a>
            <a
              href={`mailto:${settings.email}`}
              className="hidden items-center gap-1.5 transition hover:text-white sm:inline-flex"
            >
              <Mail className="size-3.5" aria-hidden="true" />
              {settings.email}
            </a>
          </div>

          {settings.annonceActive && settings.annonceTexte ? (
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 truncate font-medium text-sky-200 transition hover:text-white"
            >
              <span className="size-1.5 shrink-0 animate-pulse rounded-full bg-amber-300" aria-hidden="true" />
              <span className="truncate">{settings.annonceTexte}</span>
              <ArrowRight className="hidden size-3.5 shrink-0 sm:block" aria-hidden="true" />
            </Link>
          ) : (
            <span className="text-white/70">Créteil · Île-de-France</span>
          )}
        </Container>
      </div>

      <div
        className={[
          'border-b bg-white/90 backdrop-blur-xl transition-shadow duration-300',
          isScrolled ? 'border-brand-line shadow-[0_10px_30px_-24px_rgba(8,47,73,0.6)]' : 'border-transparent',
        ].join(' ')}
      >
        <Container className="flex items-center gap-4 py-2.5 lg:gap-6">
          <Link
            to="/"
            className="shrink-0 rounded-lg"
            aria-label="CEFISI, revenir à l'accueil"
            onClick={closeMenu}
          >
            <img
              src={assets.logo}
              alt="CEFISI"
              className="h-10 w-auto object-contain md:h-12"
            />
          </Link>

          <nav className="hidden flex-1 items-center justify-center gap-1 lg:flex" aria-label="Navigation principale">
            {navigation.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} className={navLinkClassName}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto hidden items-center gap-2.5 lg:flex">
            <ButtonLink
              to={accountHref}
              variant="secondary"
              size="sm"
              title={user ? 'Accéder à mon espace' : 'Accéder à l’espace sécurisé'}
            >
              {user ? <LayoutDashboard className="size-4" aria-hidden="true" /> : <LogIn className="size-4" aria-hidden="true" />}
              {accountLabel}
            </ButtonLink>
            <ButtonLink href={env.candidatureUrl} size="sm">
              Candidater
              <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          </div>

          <button
            type="button"
            className="ml-auto inline-flex size-11 items-center justify-center rounded-xl border border-brand-line text-brand-ink transition hover:bg-sky-50 lg:hidden"
            aria-label={isOpen ? 'Fermer le menu de navigation' : 'Ouvrir le menu de navigation'}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsOpen((current) => !current)}
          >
            {isOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </Container>
      </div>

      {isOpen ? (
        <div
          id="mobile-navigation"
          className="max-h-[calc(100vh-7rem)] overflow-y-auto border-b border-brand-line bg-white shadow-xl lg:hidden"
        >
          <Container className="flex flex-col gap-4 py-5">
            {settings.annonceActive && settings.annonceTexte ? (
              <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs leading-5 font-medium text-amber-900">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber-500" aria-hidden="true" />
                {settings.annonceTexte}
              </div>
            ) : null}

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
                  <ArrowRight className="size-4 opacity-40" aria-hidden="true" />
                </NavLink>
              ))}
            </nav>

            <div className="grid gap-2 border-t border-brand-line pt-4">
              <ButtonLink
                to={accountHref}
                variant="secondary"
                fullWidth
                onClick={closeMenu}
              >
                <GraduationCap className="size-4" aria-hidden="true" />
                {accountLabel}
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
