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
  solid: 'bg-primary text-white',
  outline: 'border border-brand-line bg-white text-brand-ink',
  muted: 'bg-slate-100 text-slate-600',
  accent: 'bg-sky-soft text-sky-deep',
  success: 'bg-sky-soft text-sky-deep',
  dark: 'bg-ink text-white',
  inverse: 'border border-white/35 text-white',
}

export function Badge({ variant = 'solid', className = '', children, ...props }: BadgeProps) {
  return (
    <span
      {...props}
      className={[
        'inline-flex w-fit items-center gap-1 rounded px-2 py-0.5 text-[11px] leading-4 font-medium',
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
