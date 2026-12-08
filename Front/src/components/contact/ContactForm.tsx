import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { contactDetails } from '@/data/home'
import { contactFormNote, contactSubjects } from '@/data/contact'
import { api, ApiError } from '@/lib/api'
import { Button } from '@/components/ui/Button'

type FormValues = {
  name: string
  email: string
  phone: string
  subject: string
  message: string
  consent: boolean
  website: string
}

type FormErrors = Partial<
  Record<'name' | 'email' | 'phone' | 'subject' | 'message' | 'consent', string>
>

const initialValues: FormValues = {
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
  consent: false,
  website: '',
}

const errorOrder = ['name', 'email', 'phone', 'subject', 'message', 'consent'] as const

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {}

  if (values.name.trim().length < 2) {
    errors.name = 'Indiquez votre nom et prénom.'
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Saisissez une adresse e-mail valide.'
  }

  if (values.phone.trim() !== '' && !/^[0-9+().\s-]{6,20}$/.test(values.phone.trim())) {
    errors.phone = 'Saisissez un numéro de téléphone valide.'
  }

  if (values.subject === '') {
    errors.subject = 'Choisissez un objet.'
  }

  if (values.message.trim().length < 20) {
    errors.message = 'Décrivez votre demande en au moins 20 caractères.'
  }

  if (!values.consent) {
    errors.consent =
      'Vous devez accepter la politique de confidentialité pour envoyer votre message.'
  }

  return errors
}

function fieldClassName(hasError: boolean) {
  return [
    'w-full rounded border bg-white px-3 text-sm text-ink transition placeholder:text-slate-400 focus:border-primary focus:outline-none',
    hasError ? 'border-error' : 'border-brand-line',
  ].join(' ')
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) {
    return null
  }

  return (
    <p id={id} className="text-xs leading-4 text-error">
      {message}
    </p>
  )
}

export function ContactForm() {
  const formId = useId()
  const [values, setValues] = useState<FormValues>(initialValues)
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [sendError, setSendError] = useState('')

  function update<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
    setIsSubmitted(false)
  }

  function resetForm() {
    setValues(initialValues)
    setErrors({})
    setIsSubmitted(false)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    // Champ piège : un robot le remplit, un humain ne le voit pas.
    if (values.website !== '') {
      return
    }

    const nextErrors = validate(values)
    setErrors(nextErrors)

    const firstError = errorOrder.find((key) => nextErrors[key])

    if (firstError) {
      setIsSubmitted(false)
      document.getElementById(`${formId}-${firstError}`)?.focus()
      return
    }

    setIsSending(true)
    setSendError('')
    try {
      await api.post('/contact-messages', { ...values, phone: values.phone.trim() })
      setIsSubmitted(true)
      setValues(initialValues)
    } catch (error) {
      setSendError(
        error instanceof ApiError && error.status === 429
          ? 'Vous avez envoyé trop de messages. Réessayez dans une heure ou appelez-nous.'
          : 'Votre message n’a pas pu être envoyé. Vérifiez les champs puis réessayez.',
      )
    } finally {
      setIsSending(false)
    }
  }

  return (
    <form className="relative flex flex-col gap-5" noValidate onSubmit={handleSubmit}>
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor={`${formId}-website`}>Site web</label>
        <input
          id={`${formId}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(event) => update('website', event.target.value)}
        />
      </div>

      {isSubmitted ? (
        <div role="status" className="border border-primary/40 bg-sky-soft p-4">
          <p className="text-sm font-medium text-sky-deep">
            Merci, votre message a bien été enregistré.
          </p>
          <p className="mt-1 text-xs leading-4 text-brand-muted">
            Il a été transmis au secrétariat. Nous répondons sous 48 h ouvrées.
          </p>
        </div>
      ) : null}

      {sendError ? (
        <div role="alert" className="alert alert-error alert-soft text-sm">
          {sendError}
        </div>
      ) : null}

      <p className="text-xs leading-4 text-brand-muted">
        Les champs marqués d’un <span className="text-error">*</span> sont obligatoires.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${formId}-name`} className="text-sm font-medium text-ink">
            Nom et prénom <span className="text-error">*</span>
          </label>
          <input
            id={`${formId}-name`}
            name="name"
            type="text"
            autoComplete="name"
            maxLength={100}
            required
            value={values.name}
            onChange={(event) => update('name', event.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${formId}-name-error` : undefined}
            className={`${fieldClassName(Boolean(errors.name))} h-10`}
          />
          <FieldError id={`${formId}-name-error`} message={errors.name} />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${formId}-email`} className="text-sm font-medium text-ink">
            Adresse e-mail <span className="text-error">*</span>
          </label>
          <input
            id={`${formId}-email`}
            name="email"
            type="email"
            autoComplete="email"
            maxLength={160}
            required
            value={values.email}
            onChange={(event) => update('email', event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `${formId}-email-error` : undefined}
            className={`${fieldClassName(Boolean(errors.email))} h-10`}
          />
          <FieldError id={`${formId}-email-error`} message={errors.email} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${formId}-phone`} className="text-sm font-medium text-ink">
            Téléphone <span className="text-xs font-normal text-brand-muted">(facultatif)</span>
          </label>
          <input
            id={`${formId}-phone`}
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={20}
            value={values.phone}
            onChange={(event) => update('phone', event.target.value)}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? `${formId}-phone-error` : undefined}
            className={`${fieldClassName(Boolean(errors.phone))} h-10`}
          />
          <FieldError id={`${formId}-phone-error`} message={errors.phone} />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${formId}-subject`} className="text-sm font-medium text-ink">
            Objet <span className="text-error">*</span>
          </label>
          <select
            id={`${formId}-subject`}
            name="subject"
            required
            value={values.subject}
            onChange={(event) => update('subject', event.target.value)}
            aria-invalid={Boolean(errors.subject)}
            aria-describedby={errors.subject ? `${formId}-subject-error` : undefined}
            className={`${fieldClassName(Boolean(errors.subject))} h-10`}
          >
            <option value="">Choisir un objet</option>
            {contactSubjects.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>
          <FieldError id={`${formId}-subject-error`} message={errors.subject} />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${formId}-message`} className="text-sm font-medium text-ink">
          Votre message <span className="text-error">*</span>
        </label>
        <textarea
          id={`${formId}-message`}
          name="message"
          rows={6}
          maxLength={2000}
          required
          value={values.message}
          onChange={(event) => update('message', event.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={`${formId}-message-hint${errors.message ? ` ${formId}-message-error` : ''}`}
          className={`${fieldClassName(Boolean(errors.message))} py-2.5`}
        />
        <p id={`${formId}-message-hint`} className="text-xs leading-4 text-brand-muted">
          20 caractères minimum. {values.message.length}/2000
        </p>
        <FieldError id={`${formId}-message-error`} message={errors.message} />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={`${formId}-consent`}
          className="flex items-start gap-3 text-sm leading-5 text-brand-muted"
        >
          <input
            id={`${formId}-consent`}
            name="consent"
            type="checkbox"
            checked={values.consent}
            onChange={(event) => update('consent', event.target.checked)}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? `${formId}-consent-error` : undefined}
            className="mt-0.5 size-4 shrink-0 accent-primary"
          />
          <span>
            J’accepte que mes données soient utilisées pour traiter ma demande, conformément à la{' '}
            <Link
              to={contactDetails.privacyPath}
              className="font-medium text-primary underline underline-offset-2"
            >
              politique de confidentialité
            </Link>
            . <span className="text-error">*</span>
          </span>
        </label>
        <FieldError id={`${formId}-consent-error`} message={errors.consent} />
      </div>

      <p className="text-xs leading-4 text-brand-muted">{contactFormNote}</p>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button type="submit" disabled={isSending}>
          {isSending ? 'Envoi en cours' : 'Envoyer le message'}
        </Button>
        <Button type="button" variant="ghost" onClick={resetForm}>
          Réinitialiser
        </Button>
      </div>
    </form>
  )
}
