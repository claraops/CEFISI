import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { assets } from '@/config/assets'
import { landingForRole, useAuth } from '@/lib/auth/AuthProvider'
import { DEMO_PASSWORD, demoAccounts } from '@/lib/db/seed'
import { Button } from '@/components/ui/Button'

export function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const emailId = useId()
  const passwordId = useId()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const from = (location.state as { from?: string } | null)?.from

  if (user) {
    const isAllowedFrom = from ? from.startsWith(landingForRole(user.role)) : false
    return <Navigate to={isAllowedFrom ? from! : landingForRole(user.role)} replace />
  }

  function fillDemo(demoEmail: string) {
    setEmail(demoEmail)
    setPassword(DEMO_PASSWORD)
    setError('')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = login(email, password)

    if (!result.ok) {
      setError(result.error)
      return
    }

    const landing = landingForRole(result.user.role)
    navigate(from && from.startsWith(landing) ? from : landing, { replace: true })
  }

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <section className="bg-deep relative isolate hidden flex-col justify-between overflow-hidden p-10 text-white lg:flex lg:p-12">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -top-24 -left-16 size-96 rounded-full bg-sky-400/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 right-0 size-80 rounded-full bg-teal-300/20 blur-3xl"
          aria-hidden="true"
        />

        <Link to="/" className="relative w-fit rounded-xl">
          <span className="inline-block rounded-xl bg-white p-2.5 shadow-lg">
            <img src={assets.logo} alt="CEFISI" className="h-9 w-auto object-contain" />
          </span>
        </Link>

        <div className="relative flex max-w-lg flex-col gap-6">
          <p className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.16em] text-sky-200 uppercase backdrop-blur">
            <Sparkles className="size-3.5 text-amber-300" aria-hidden="true" />
            Espace sécurisé
          </p>
          <h1 className="text-4xl leading-[1.08] font-extrabold tracking-[-0.04em] text-white">
            Pilotez le CEFISI,
            <br />
            <span className="text-gradient">de la pédagogie aux documents.</span>
          </h1>
          <p className="text-sm leading-7 text-sky-100/75">
            Un back-office unique pour publier les contenus, gérer les documents par rôle,
            répondre aux messages et suivre les inscriptions.
          </p>

          <ul className="flex flex-col gap-3">
            {[
              'Documents pédagogiques et administratifs par rôle',
              'Publication immédiate des formations et rentrées',
              'Suivi des messages du site public',
            ].map((item) => (
              <li key={item} className="flex gap-2.5 text-sm text-sky-100/85">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-teal-300" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex flex-wrap items-center gap-4 text-[11px] text-white/45">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 text-sky-300" aria-hidden="true" />
            Accès protégé par rôle
          </span>
          <span className="inline-flex items-center gap-1.5">
            <GraduationCap className="size-3.5 text-teal-300" aria-hidden="true" />
            Organisme certifié Qualiopi
          </span>
        </div>
      </section>

      <section className="flex flex-col justify-center px-4 py-10 sm:px-8 lg:px-12">
        <div className="mx-auto flex w-full max-w-md flex-col gap-7">
          <div className="flex items-center justify-between lg:hidden">
            <img src={assets.logo} alt="CEFISI" className="h-10 w-auto object-contain" />
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-muted"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Site public
            </Link>
          </div>

          <div className="flex flex-col gap-1.5">
            <p className="text-[11px] font-bold tracking-[0.18em] text-sky-600 uppercase">
              Connexion
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-ink md:text-3xl">
              Accéder à mon espace
            </h2>
            <p className="text-sm leading-6 text-brand-muted">
              Utilisez vos identifiants CEFISI. Le verrouillage est automatique après 5 tentatives
              échouées.
            </p>
          </div>

          <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
            {error ? (
              <p
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs leading-5 font-medium text-rose-700"
              >
                {error}
              </p>
            ) : null}

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={emailId}
                className="text-xs font-bold tracking-wide text-slate-600 uppercase"
              >
                Adresse e-mail
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id={emailId}
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    setError('')
                  }}
                  placeholder="prenom@cefisi.com"
                  className="h-12 w-full rounded-xl border border-brand-line bg-white pr-3 pl-10 text-sm text-ink transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-100 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={passwordId}
                className="text-xs font-bold tracking-wide text-slate-600 uppercase"
              >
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
                  className="h-12 w-full rounded-xl border border-brand-line bg-white pr-11 pl-10 text-sm text-ink transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-100 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className="absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-ink"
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

            <Button type="submit" size="lg" fullWidth className="mt-1">
              Se connecter
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </form>

          <div className="flex flex-col gap-3 rounded-2xl border border-brand-line bg-slate-50 p-4">
            <div>
              <p className="text-xs font-bold text-ink">Comptes de démonstration</p>
              <p className="mt-0.5 text-[11px] leading-4 text-brand-muted">
                Cliquez sur un profil pour préremplir. Mot de passe :{' '}
                <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] text-sky-700">
                  {DEMO_PASSWORD}
                </code>
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {demoAccounts.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => fillDemo(account.email)}
                  className="flex flex-col rounded-xl border border-brand-line bg-white px-3 py-2.5 text-left transition hover:border-sky-300 hover:bg-sky-50"
                >
                  <span className="text-[11px] font-bold text-ink">{account.label}</span>
                  <span className="truncate text-[10px] text-brand-muted">{account.email}</span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-xs leading-5 text-brand-muted">
            <Link to="/" className="font-semibold text-sky-700 hover:underline">
              Retour au site public
            </Link>
            {' · '}
            Besoin d’aide ?{' '}
            <Link to="/contact" className="font-semibold text-sky-700 hover:underline">
              Contactez-nous
            </Link>
          </p>
        </div>
      </section>
    </div>
  )
}
