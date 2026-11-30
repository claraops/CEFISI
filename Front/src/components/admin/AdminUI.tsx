import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'

type AdminPageHeaderProps = {
  eyebrow?: string
  title: string
  description?: string
  actions?: ReactNode
}

export function AdminPageHeader({ eyebrow, title, description, actions }: AdminPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="flex max-w-2xl flex-col gap-1.5">
        {eyebrow ? (
          <p className="text-[11px] font-bold tracking-[0.18em] text-sky-600 uppercase">{eyebrow}</p>
        ) : null}
        <h1 className="text-2xl font-bold tracking-tight text-ink md:text-[1.75rem]">{title}</h1>
        {description ? (
          <p className="text-sm leading-6 text-brand-muted">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}

type PanelProps = {
  children: ReactNode
  className?: string
  title?: string
  description?: string
  actions?: ReactNode
}

export function Panel({ children, className = '', title, description, actions }: PanelProps) {
  return (
    <section
      className={[
        'flex flex-col gap-4 rounded-2xl border border-brand-line/80 bg-white p-5 shadow-sm',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {title || actions ? (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            {title ? <h2 className="text-base font-bold text-ink">{title}</h2> : null}
            {description ? (
              <p className="mt-1 text-xs leading-5 text-brand-muted">{description}</p>
            ) : null}
          </div>
          {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  )
}

type StatCardProps = {
  label: string
  value: string | number
  detail?: string
  icon: ReactNode
  tone?: 'sky' | 'teal' | 'amber' | 'violet'
}

const statTones: Record<NonNullable<StatCardProps['tone']>, string> = {
  sky: 'from-sky-500 to-cyan-500',
  teal: 'from-teal-500 to-emerald-500',
  amber: 'from-amber-400 to-orange-500',
  violet: 'from-violet-500 to-purple-600',
}

export function StatCard({ label, value, detail, icon, tone = 'sky' }: StatCardProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-brand-line/80 bg-white p-5 shadow-sm">
      <div
        className={`pointer-events-none absolute -top-8 -right-6 size-24 rounded-full bg-gradient-to-br ${statTones[tone]} opacity-10 blur-xl`}
        aria-hidden="true"
      />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold tracking-[0.12em] text-slate-400 uppercase">{label}</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-ink">{value}</p>
          {detail ? <p className="mt-1 text-xs text-brand-muted">{detail}</p> : null}
        </div>
        <span
          className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${statTones[tone]} text-white shadow-sm`}
        >
          {icon}
        </span>
      </div>
    </div>
  )
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-brand-line bg-slate-50/60 px-6 py-12 text-center">
      <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
        {icon}
      </span>
      <h3 className="text-base font-bold text-ink">{title}</h3>
      <p className="max-w-sm text-sm leading-6 text-brand-muted">{description}</p>
      {action}
    </div>
  )
}

type ModalProps = {
  open: boolean
  title: string
  description?: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  size?: 'md' | 'lg'
}

export function Modal({
  open,
  title,
  description,
  onClose,
  children,
  footer,
  size = 'md',
}: ModalProps) {
  useEffect(() => {
    if (!open) {
      return
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onClose])

  if (!open) {
    return null
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-ink/60 p-4 backdrop-blur-sm md:items-center md:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={[
          'my-4 flex w-full flex-col rounded-2xl bg-white shadow-2xl',
          size === 'lg' ? 'max-w-3xl' : 'max-w-xl',
        ].join(' ')}
      >
        <div className="flex items-start justify-between gap-4 border-b border-brand-line p-5">
          <div>
            <h2 className="text-lg font-bold text-ink">{title}</h2>
            {description ? (
              <p className="mt-1 text-xs leading-5 text-brand-muted">{description}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-ink"
            aria-label="Fermer"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-4 p-5">{children}</div>

        {footer ? (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-brand-line bg-slate-50/70 p-4">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  )
}

export const fieldClassName =
  'h-11 w-full rounded-xl border border-brand-line bg-white px-3 text-sm text-ink transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-100 focus:outline-none'

export const textareaClassName =
  'min-h-24 w-full rounded-xl border border-brand-line bg-white px-3 py-2.5 text-sm text-ink transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-100 focus:outline-none'

export function Field({
  label,
  htmlFor,
  hint,
  children,
  className = '',
}: {
  label: string
  htmlFor: string
  hint?: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={['flex flex-col gap-1.5', className].filter(Boolean).join(' ')}>
      <label htmlFor={htmlFor} className="text-xs font-bold tracking-wide text-slate-600 uppercase">
        {label}
      </label>
      {children}
      {hint ? <p className="text-[11px] leading-4 text-slate-400">{hint}</p> : null}
    </div>
  )
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (next: boolean) => void
  label: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={[
        'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition',
        checked ? 'bg-teal-500' : 'bg-slate-300',
      ].join(' ')}
    >
      <span
        className={[
          'inline-block size-4 rounded-full bg-white shadow transition',
          checked ? 'translate-x-6' : 'translate-x-1',
        ].join(' ')}
      />
    </button>
  )
}
