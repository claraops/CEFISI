import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'

type AdminPageHeaderProps = {
  title: string
  description?: string
  actions?: ReactNode
}

export function AdminPageHeader({ title, description, actions }: AdminPageHeaderProps) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div className="flex max-w-2xl flex-col gap-1">
        <h1 className="text-xl font-bold text-ink md:text-2xl">{title}</h1>
        {description ? (
          <p className="text-[13px] leading-5 text-brand-muted">{description}</p>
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
        'flex flex-col gap-3.5 rounded border border-brand-line bg-white p-4 md:p-5',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {title || actions ? (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            {title ? <h2 className="text-[15px] font-bold text-ink">{title}</h2> : null}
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

export function StatCard({ label, value, detail, icon }: StatCardProps) {
  return (
    <div className="flex items-start justify-between gap-3 rounded border border-brand-line bg-white p-4">
      <div>
        <p className="text-xs font-medium text-brand-muted">{label}</p>
        <p className="mt-1 text-xl font-bold text-ink">{value}</p>
        {detail ? <p className="mt-1 text-[11px] text-brand-muted">{detail}</p> : null}
      </div>
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded border border-brand-line text-primary">
        {icon}
      </span>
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
    <div className="flex flex-col items-center gap-3 rounded border border-dashed border-brand-line bg-brand-surface px-6 py-10 text-center">
      <span className="inline-flex size-10 items-center justify-center rounded border border-brand-line bg-white text-brand-muted">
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
    <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-ink/50 p-4 md:items-center md:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={[
          'my-4 flex w-full flex-col rounded border border-brand-line bg-white',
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
            className="inline-flex size-8 shrink-0 items-center justify-center rounded text-brand-muted transition hover:bg-slate-100 hover:text-ink"
            aria-label="Fermer"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-4 p-5">{children}</div>

        {footer ? (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-brand-line bg-brand-surface p-4">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  )
}

export const fieldClassName =
  'h-10 w-full rounded border border-brand-line bg-white px-3 text-sm text-ink transition placeholder:text-slate-400 focus:border-primary focus:outline-none'

export const textareaClassName =
  'min-h-24 w-full rounded border border-brand-line bg-white px-3 py-2.5 text-sm text-ink transition placeholder:text-slate-400 focus:border-primary focus:outline-none'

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
      <label htmlFor={htmlFor} className="text-xs font-medium text-brand-muted">
        {label}
      </label>
      {children}
      {hint ? <p className="text-[11px] leading-4 text-brand-muted">{hint}</p> : null}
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
        'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition',
        checked ? 'border-primary bg-primary' : 'border-brand-line bg-slate-200',
      ].join(' ')}
    >
      <span
        className={[
          'inline-block size-4 rounded-full bg-white transition',
          checked ? 'translate-x-6' : 'translate-x-1',
        ].join(' ')}
      />
    </button>
  )
}
