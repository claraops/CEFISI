import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api, ApiError } from '@/lib/api'
import { AuthCard } from '@/components/auth/AuthCard'
import { Button } from '@/components/ui/Button'

export function ForgotPasswordPage() {
  const emailId = useId()
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'sending') {
      return
    }
    setStatus('sending')
    setError('')
    try {
      await api.post('/auth/forgot-password', { email: email.trim() }, { quiet401: true })
      setStatus('sent')
    } catch (caught) {
      setStatus('idle')
      setError(
        caught instanceof ApiError && caught.status === 400
          ? 'Saisissez une adresse e-mail valide.'
          : 'Impossible d’envoyer la demande pour le moment. Réessayez dans un instant.',
      )
    }
  }

  if (status === 'sent') {
    return (
      <AuthCard pageTitle="E-mail envoyé" title="Vérifiez votre boîte mail">
        <div role="status" className="alert alert-success alert-soft items-start text-sm">
          <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
          <span>
            Si un compte existe pour <strong>{email.trim()}</strong>, un lien de réinitialisation
            vient d’être envoyé. Il est valable 1 heure et ne peut servir qu’une fois.
          </span>
        </div>
        <p className="text-xs leading-5 text-brand-muted">
          Rien reçu ? Vérifiez vos courriers indésirables ou refaites une demande.
        </p>
        <Link to="/admin/login" className="text-xs font-medium text-primary hover:underline">
          Retour à la connexion
        </Link>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      pageTitle="Mot de passe oublié"
      title="Mot de passe oublié"
      description="Saisissez l’adresse e-mail de votre compte. Nous vous envoyons un lien pour choisir un nouveau mot de passe."
    >
      <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        {error ? (
          <p role="alert" className="alert alert-error alert-soft text-xs">
            {error}
          </p>
        ) : null}
        <div className="flex flex-col gap-1.5">
          <label htmlFor={emailId} className="text-xs font-medium text-brand-muted">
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
              autoComplete="email"
              required
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                setError('')
              }}
              placeholder="prenom@cefisi.com"
              className="h-11 w-full rounded border border-brand-line bg-white pr-3 pl-10 text-sm text-ink transition placeholder:text-slate-400 focus:border-primary focus:outline-none"
            />
          </div>
        </div>
        <Button type="submit" size="lg" fullWidth disabled={status === 'sending' || !email.trim()}>
          {status === 'sending' ? 'Envoi en cours' : 'Envoyer le lien'}
        </Button>
      </form>
      <Link
        to="/admin/login"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        Retour à la connexion
      </Link>
    </AuthCard>
  )
}
