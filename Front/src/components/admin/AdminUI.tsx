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
    <section className={['card card-border bg-base-100', className].filter(Boolean).join(' ')}>
      <div className="card-body gap-3.5 p-4 md:p-5">
        {title || actions ? (
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              {title ? <h2 className="card-title text-[15px]">{title}</h2> : null}
              {description ? <p className="mt-1 text-xs text-base-content/70">{description}</p> : null}
            </div>
            {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
          </div>
        ) : null}
        {children}
      </div>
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
    <div className="stats border border-base-300 bg-base-100">
      <div className="stat p-4">
        <div className="stat-figure text-primary">{icon}</div>
        <div className="stat-title text-xs">{label}</div>
        <div className="stat-value text-xl">{value}</div>
        {detail ? <div className="stat-desc">{detail}</div> : null}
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
    <div className="card card-dash bg-base-200/50">
      <div className="card-body items-center gap-3 py-10 text-center">
        <span className="text-base-content/60">{icon}</span>
        <h3 className="card-title text-base">{title}</h3>
        <p className="max-w-sm text-sm text-base-content/70">{description}</p>
        {action}
      </div>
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

/** Fenêtre daisyUI : bas d'écran sur mobile, centrée dès `sm`, défilement géré par `modal-box`. */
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
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) {
    return null
  }

  return (
    <dialog open className="modal modal-open modal-bottom z-[80] sm:modal-middle" aria-label={title}>
      <div className={['modal-box', size === 'lg' ? 'max-w-3xl' : 'max-w-xl'].join(' ')}>
        <button type="button" onClick={onClose} className="btn btn-sm btn-circle btn-ghost absolute top-3 right-3" aria-label="Fermer">
          <X className="size-4" aria-hidden="true" />
        </button>
        <h3 className="pr-10 text-lg font-bold">{title}</h3>
        {description ? <p className="pt-1 text-sm text-base-content/70">{description}</p> : null}
        <div className="flex flex-col gap-4 py-4">{children}</div>
        {footer ? <div className="modal-action mt-0 flex-wrap items-center">{footer}</div> : null}
      </div>
      <button type="button" className="modal-backdrop" aria-label="Fermer" onClick={onClose} />
    </dialog>
  )
}

export const fieldClassName = 'input w-full'
export const selectClassName = 'select w-full'
export const textareaClassName = 'textarea w-full min-h-24'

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
    <fieldset className={['fieldset min-w-0 p-0', className].filter(Boolean).join(' ')}>
      <legend className="fieldset-legend">
        <label htmlFor={htmlFor}>{label}</label>
      </legend>
      {children}
      {hint ? <p className="label whitespace-normal">{hint}</p> : null}
    </fieldset>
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
    <input
      type="checkbox"
      role="switch"
      className="toggle toggle-primary"
      checked={checked}
      aria-label={label}
      onChange={(event) => onChange(event.target.checked)}
    />
  )
}
