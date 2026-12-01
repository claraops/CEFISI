import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost'
export type ButtonSize = 'md' | 'sm'

type VisualProps = {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  children: ReactNode
}

const baseClassName =
  'inline-flex items-center justify-center gap-2 rounded-[4px] text-sm font-medium leading-5 transition duration-200 disabled:pointer-events-none disabled:opacity-50'

const variantClassNames: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-content shadow-sm hover:bg-primary/90 active:scale-[0.99]',
  secondary:
    'border border-base-content bg-base-100 text-base-content hover:bg-base-200 active:scale-[0.99]',
  ghost: 'text-base-content hover:bg-base-200',
}

const sizeClassNames: Record<ButtonSize, string> = {
  md: 'min-h-11 px-6 py-3',
  sm: 'min-h-9 px-4 py-2',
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
