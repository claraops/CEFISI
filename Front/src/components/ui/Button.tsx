import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'inverse' | 'sun'
export type ButtonSize = 'md' | 'sm' | 'lg'

type VisualProps = {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  children: ReactNode
}

const baseClassName =
  'inline-flex items-center justify-center gap-2 rounded-xl font-semibold leading-5 transition duration-200 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]'

const variantClassNames: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-r from-sky-600 via-sky-500 to-cyan-500 text-white shadow-[0_14px_34px_-16px_rgba(2,132,199,0.9)] hover:brightness-[1.06] hover:shadow-[0_18px_40px_-14px_rgba(2,132,199,0.85)]',
  secondary:
    'border border-brand-line bg-white text-brand-ink shadow-sm hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800',
  ghost: 'text-brand-ink hover:bg-sky-50 hover:text-sky-800',
  inverse:
    'border border-white/25 bg-white/10 text-white backdrop-blur hover:border-white/40 hover:bg-white/20',
  sun: 'bg-gradient-to-r from-amber-400 to-orange-400 text-[#3b2405] shadow-[0_14px_34px_-16px_rgba(245,158,11,0.9)] hover:brightness-[1.04]',
}

const sizeClassNames: Record<ButtonSize, string> = {
  md: 'min-h-11 px-6 py-3 text-sm',
  sm: 'min-h-9 px-4 py-2 text-xs',
  lg: 'min-h-13 px-8 py-4 text-base',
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
