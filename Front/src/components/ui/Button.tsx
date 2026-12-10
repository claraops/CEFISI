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

const variantClassNames: Record<ButtonVariant, string> = {
  primary: 'btn-primary',
  secondary: 'btn-outline',
  ghost: 'btn-ghost',
  inverse: 'btn-outline border-white/35 text-white hover:border-white/50 hover:bg-white/15',
  light: 'border-transparent bg-white text-primary hover:bg-base-200',
  sun: 'btn-primary',
}

// Cible tactile WCAG : la taille md de daisyUI fait 2.5rem, on garde 2.75rem.
const sizeClassNames: Record<ButtonSize, string> = {
  md: 'min-h-11',
  sm: 'btn-sm',
  lg: 'btn-lg',
}

function buttonClassName({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
}: Pick<VisualProps, 'variant' | 'size' | 'fullWidth'> & { className?: string }) {
  return [
    'btn',
    variantClassNames[variant],
    sizeClassNames[size],
    fullWidth ? 'btn-block' : '',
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
