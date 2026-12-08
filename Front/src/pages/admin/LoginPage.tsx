import { useEffect, useId, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, Eye, EyeOff, Lock, User } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { assets } from '@/config/assets'
import { landingForRole, useAuth } from '@/lib/auth/AuthProvider'
import { Button } from '@/components/ui/Button'

export function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const emailId = useId()
  const passwordId = useId()

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [lockedUntil, setLockedUntil] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (lockedUntil === null) {
      return
    }
    const timer = window.setInterval(() => {
      const current = Date.now()
      setNow(current)
      if (current >= lockedUntil) {
        setLockedUntil(null)
        setError('')
      }
    }, 1000)
    return () => window.clearInterval(timer)
  }, [lockedUntil])

  const remainingSeconds = lockedUntil === null ? 0 : Math.max(0, Math.ceil((lockedUntil - now) / 1000))
  const locked = remainingSeconds > 0

  const from = (location.state as { from?: string } | null)?.from

  if (user) {
    const isAllowedFrom = from ? from.startsWith(landingForRole(user.role)) : false
    return <Navigate to={isAllowedFrom ? from! : landingForRole(user.role)} replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (locked || submitting) {
      return
    }
    setSubmitting(true)
    const result = await login(identifier, password)
    setSubmitting(false)

    if (!result.ok) {
      setPassword('')
      setError(result.error)
      if (result.retryAfterSeconds) {
        setNow(Date.now())
        setLockedUntil(Date.now() + result.retryAfterSeconds * 1000)
      }
      return
    }

    const landing = landingForRole(result.user.role)
    navigate(from && from.startsWith(landing) ? from : landing, { replace: true })
  }

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <section className="hidden flex-col justify-between bg-ink p-10 text-white lg:flex lg:p-12">
        <Link to="/" className="w-fit">
          <span className="inline-block rounded bg-white p-2.5">
            <img src={assets.logo} alt="CEFISI" className="h-9 w-auto object-contain" />
          </span>
        </Link>

        <div className="flex max-w-lg flex-col gap-5">
          <p className="text-xs text-white/55">Espace sécurisé</p>
          <h1 className="text-3xl leading-tight font-bold text-white">
            Pilotez le CEFISI, de la pédagogie aux documents.
          </h1>
          <p className="text-sm leading-6 text-white/70">
            Un back-office unique pour publier les contenus, gérer les documents par rôle, répondre
            aux messages et suivre les inscriptions.
          </p>

          <ul className="flex flex-col gap-2 border-t border-white/15 pt-5 text-sm text-white/70">
            <li>Documents pédagogiques et administratifs par rôle</li>
            <li>Publication immédiate des formations et rentrées</li>
            <li>Suivi des messages du site public</li>
          </ul>
        </div>

        <p className="text-xs text-white/45">
          Accès protégé par rôle. Organisme certifié Qualiopi.
        </p>
      </section>

      <section className="flex flex-col justify-center px-4 py-10 sm:px-8 lg:px-12">
        <div className="mx-auto flex w-full max-w-md flex-col gap-7">
          <div className="flex items-center justify-between lg:hidden">
            <img src={assets.logo} alt="CEFISI" className="h-10 w-auto object-contain" />
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-muted"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Site public
            </Link>
          </div>

          <div className="flex flex-col gap-1.5">
            <h1 className="text-2xl font-bold text-ink md:text-3xl">Accéder à mon espace</h1>
            <p className="text-sm leading-6 text-brand-muted">
              Utilisez votre identifiant ou votre adresse e-mail. Le compte est bloqué temporairement
              après plusieurs tentatives échouées.
            </p>
          </div>

          <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
            {error ? (
              <p
                role="alert"
                className="rounded border border-red-200 bg-red-50 px-3.5 py-3 text-xs leading-5 font-medium text-red-700"
              >
                {error}
                {locked ? (
                  <span className="mt-1 block font-semibold" aria-live="polite">
                    Réessayez dans {Math.floor(remainingSeconds / 60)} min{' '}
                    {String(remainingSeconds % 60).padStart(2, '0')} s.
                  </span>
                ) : null}
              </p>
            ) : null}

            <div className="flex flex-col gap-1.5">
              <label htmlFor={emailId} className="text-xs font-medium text-brand-muted">
                Identifiant ou adresse e-mail
              </label>
              <div className="relative">
                <User
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id={emailId}
                  type="text"
                  autoComplete="username"
                  required
                  value={identifier}
                  onChange={(event) => {
                    setIdentifier(event.target.value)
                    setError('')
                  }}
                  placeholder="identifiant ou prenom@cefisi.com"
                  className="h-11 w-full rounded border border-brand-line bg-white pr-3 pl-10 text-sm text-ink transition placeholder:text-slate-400 focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor={passwordId} className="text-xs font-medium text-brand-muted">
                Mot de passe
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id={passwordId}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    setError('')
                  }}
                  placeholder="••••••••"
                  className="h-11 w-full rounded border border-brand-line bg-white pr-11 pl-10 text-sm text-ink transition placeholder:text-slate-400 focus:border-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className="absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-100 hover:text-ink"
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  {showPassword ? (
                    <EyeOff className="size-4" aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <Button type="submit" size="lg" fullWidth className="mt-1" disabled={locked || submitting}>
              {submitting ? 'Connexion en cours' : 'Se connecter'}
            </Button>
            <Link
              to="/admin/mot-de-passe-oublie"
              className="text-center text-xs font-medium text-primary hover:underline"
            >
              Mot de passe oublié ?
            </Link>
          </form>

          <p className="text-center text-xs leading-5 text-brand-muted">
            <Link to="/" className="font-medium text-primary hover:underline">
              Retour au site public
            </Link>
            . Besoin d’aide ?{' '}
            <Link to="/contact" className="font-medium text-primary hover:underline">
              Contactez-nous
            </Link>
          </p>
        </div>
      </section>
    </div>
  )
}
