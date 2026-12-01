import type { HTMLAttributes, ReactNode } from 'react'

export type BadgeVariant = 'solid' | 'outline' | 'muted'

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant
  children: ReactNode
}

const variantClassNames: Record<BadgeVariant, string> = {
  solid: 'bg-neutral text-neutral-content',
  outline: 'border border-base-content text-base-content',
  muted: 'bg-base-200 text-muted',
}

export function Badge({ variant = 'solid', className = '', children, ...props }: BadgeProps) {
  return (
    <span
      {...props}
      className={[
        'inline-flex w-fit items-center rounded-[4px] px-2 py-1 text-xs leading-4',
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
