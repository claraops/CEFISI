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
      <div className={['modal-box flex flex-col gap-4 p-0', size === 'lg' ? 'max-w-3xl' : 'max-w-xl'].join(' ')}>
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-base-300 bg-base-100 p-4 sm:p-5">
          <div>
            <h2 className="text-lg font-bold">{title}</h2>
            {description ? <p className="mt-1 text-xs text-base-content/70">{description}</p> : null}
          </div>
          <button type="button" onClick={onClose} className="btn btn-ghost btn-sm btn-square" aria-label="Fermer">
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        <div className="flex flex-col gap-4 px-4 sm:px-5">{children}</div>
        {footer ? (
          <div className="modal-action sticky bottom-0 mt-0 flex-wrap items-center justify-end gap-2 border-t border-base-300 bg-base-100 p-4">
            {footer}
          </div>
        ) : null}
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
    <fieldset className={['fieldset p-0', className].filter(Boolean).join(' ')}>
      <label htmlFor={htmlFor} className="fieldset-legend">
        {label}
      </label>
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
