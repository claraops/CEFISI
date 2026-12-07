import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'inverse' | 'light' | 'sun'
export type ButtonSize = 'md' | 'sm' | 'lg'

type VisualProps = {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  children: ReactNode
}

const baseClassName =
  'inline-flex items-center justify-center gap-2 rounded-md font-semibold leading-5 transition duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50'

const variantClassNames: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-white shadow-soft hover:bg-sky-deep hover:shadow-card active:translate-y-px',
  secondary:
    'border border-brand-line bg-white text-brand-ink shadow-soft hover:border-slate-300 hover:bg-brand-surface active:translate-y-px',
  ghost: 'text-brand-ink hover:bg-slate-100',
  inverse: 'border border-white/35 bg-white/5 text-white hover:bg-white/15',
  light: 'bg-white text-primary shadow-soft hover:bg-brand-surface hover:shadow-card active:translate-y-px',
  sun: 'bg-primary text-white shadow-soft hover:bg-sky-deep hover:shadow-card active:translate-y-px',
}

const sizeClassNames: Record<ButtonSize, string> = {
  md: 'min-h-11 px-5 py-2.5 text-sm',
  sm: 'min-h-9 px-3.5 py-1.5 text-xs',
  lg: 'min-h-12 px-7 py-3 text-base',
}

function buttonClassName({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
}: Pick<VisualProps, 'variant' | 'size' | 'fullWidth'> & { className?: string }) {
  return [
    baseClassName,
    variantClassNames[variant],
    sizeClassNames[size],
    fullWidth ? 'w-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')
}

export type ButtonLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> &
  VisualProps & {
    href?: string
    to?: string
  }

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
  children,
  href,
  to,
  target,
  rel,
  ...anchorProps
}: ButtonLinkProps) {
  const computedClassName = buttonClassName({ variant, size, fullWidth, className })

  if (to) {
    return (
      <Link {...anchorProps} to={to} className={computedClassName}>
        {children}
      </Link>
    )
  }

  const isExternal = typeof href === 'string' && /^https?:\/\//.test(href)

  return (
    <a
      {...anchorProps}
      href={href}
      target={isExternal ? '_blank' : target}
      rel={isExternal ? 'noopener noreferrer' : rel}
      className={computedClassName}
    >
      {children}
    </a>
  )
}

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & VisualProps

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
  children,
  type = 'button',
  ...buttonProps
}: ButtonProps) {
  return (
    <button
      {...buttonProps}
      type={type}
      className={buttonClassName({ variant, size, fullWidth, className })}
    >
      {children}
    </button>
  )
}
