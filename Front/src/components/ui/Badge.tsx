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
  solid: 'bg-sky-600 text-white',
  outline: 'border border-sky-200 bg-sky-50 text-sky-800',
  muted: 'bg-slate-100 text-slate-600',
  accent: 'bg-amber-100 text-amber-800',
  success: 'bg-teal-100 text-teal-800',
  dark: 'bg-ink text-white',
  inverse: 'border border-white/25 bg-white/10 text-white',
}

export function Badge({ variant = 'solid', className = '', children, ...props }: BadgeProps) {
  return (
    <span
      {...props}
      className={[
        'inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-1 text-[11px] leading-4 font-semibold tracking-wide',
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
