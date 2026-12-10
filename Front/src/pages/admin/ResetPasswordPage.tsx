import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { CheckCircle2, Eye, EyeOff, Lock, TriangleAlert } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { api, ApiError } from '@/lib/api'
import { isStrongPassword, passwordRules, passwordScore } from '@/lib/auth/password'
import { AuthCard } from '@/components/auth/AuthCard'
import { Button, ButtonLink } from '@/components/ui/Button'

export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const passwordId = useId()
  const confirmId = useId()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'expired'>(
    token ? 'idle' : 'expired',
  )
  const [error, setError] = useState('')

  const score = passwordScore(password)
  const mismatch = confirm.length > 0 && confirm !== password
  const canSubmit = isStrongPassword(password) && password === confirm && status !== 'sending'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSubmit) {
      return
    }
    setStatus('sending')
    setError('')
    try {
      await api.post('/auth/reset-password', { token, password }, { quiet401: true })
      setStatus('done')
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 400 && /token/i.test(caught.message)) {
        setStatus('expired')
        return
      }
      setStatus('idle')
      setError(
        caught instanceof ApiError && caught.status === 400
          ? 'Ce mot de passe ne respecte pas la règle de sécurité.'
          : 'Impossible de réinitialiser le mot de passe pour le moment. Réessayez dans un instant.',
      )
    }
  }

  if (status === 'expired') {
    return (
      <AuthCard pageTitle="Lien expiré" title="Ce lien n’est plus valable">
        <div role="alert" className="alert alert-warning alert-soft items-start text-sm">
          <TriangleAlert className="size-5 shrink-0" aria-hidden="true" />
          <span>
            Le lien de réinitialisation est expiré, déjà utilisé ou incorrect. Faites une nouvelle
            demande pour en recevoir un autre.
          </span>
        </div>
        <ButtonLink to="/admin/mot-de-passe-oublie" fullWidth>
          Refaire une demande
        </ButtonLink>
      </AuthCard>
    )
  }

  if (status === 'done') {
    return (
      <AuthCard pageTitle="Mot de passe modifié" title="Mot de passe modifié">
        <div role="status" className="alert alert-success alert-soft items-start text-sm">
          <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
          <span>Votre nouveau mot de passe est enregistré. Vous pouvez vous connecter.</span>
        </div>
        <ButtonLink to="/admin/login" fullWidth>
          Se connecter
        </ButtonLink>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      pageTitle="Réinitialiser le mot de passe"
      title="Nouveau mot de passe"
      description="Choisissez un mot de passe que vous n’utilisez pas ailleurs."
    >
      <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        {error ? (
          <p role="alert" className="alert alert-error alert-soft text-xs">
            {error}
          </p>
        ) : null}

        <div className="flex flex-col gap-1.5">
          <label htmlFor={passwordId} className="text-xs font-medium text-brand-muted">
            Nouveau mot de passe
          </label>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id={passwordId}
              type={show ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                setError('')
              }}
              className="h-11 w-full rounded border border-brand-line bg-white pr-11 pl-10 text-sm text-ink transition focus:border-primary focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShow((current) => !current)}
              className="absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-100 hover:text-ink"
              aria-label={show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            >
              {show ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
          <progress
            className={`progress h-1.5 w-full ${score === passwordRules.length ? 'progress-success' : score >= 3 ? 'progress-warning' : 'progress-error'}`}
            value={score}
            max={passwordRules.length}
            aria-label="Force du mot de passe"
          />
          <ul className="grid gap-0.5 text-[11px] text-brand-muted sm:grid-cols-2">
            {passwordRules.map((rule) => (
              <li key={rule.key} className={rule.test(password) ? 'font-medium text-success' : ''}>
                {rule.test(password) ? 'OK : ' : ''}
                {rule.label}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={confirmId} className="text-xs font-medium text-brand-muted">
            Confirmer le mot de passe
          </label>
          <input
            id={confirmId}
            type={show ? 'text' : 'password'}
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            aria-invalid={mismatch}
            className="h-11 w-full rounded border border-brand-line bg-white px-3.5 text-sm text-ink transition focus:border-primary focus:outline-none"
          />
          {mismatch ? (
            <p role="alert" className="text-[11px] font-medium text-error">
              Les deux mots de passe ne sont pas identiques.
            </p>
          ) : null}
        </div>

        <Button type="submit" size="lg" fullWidth disabled={!canSubmit}>
          {status === 'sending' ? 'Enregistrement' : 'Enregistrer le mot de passe'}
        </Button>
      </form>
      <Link to="/admin/login" className="text-xs font-medium text-primary hover:underline">
        Retour à la connexion
      </Link>
    </AuthCard>
  )
}
