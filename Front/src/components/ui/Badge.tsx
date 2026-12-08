import type { HTMLAttributes, ReactNode } from 'react'

export type BadgeVariant =
  | 'solid'
  | 'outline'
  | 'muted'
  | 'accent'
  | 'success'
  | 'dark'
  | 'inverse'

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant
  children: ReactNode
}

const variantClassNames: Record<BadgeVariant, string> = {
  solid: 'badge-primary',
  outline: 'badge-outline',
  muted: 'badge-soft',
  accent: 'badge-info badge-soft',
  success: 'badge-success badge-soft',
  dark: 'badge-neutral',
  inverse: 'badge-outline border-white/35 text-white',
}

export function Badge({ variant = 'solid', className = '', children, ...props }: BadgeProps) {
  return (
    <span
      {...props}
      className={[
        'badge badge-sm',
        variantClassNames[variant],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </span>
  )
}
