import type { HTMLAttributes, ReactNode } from 'react'

type CardProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode
}

export function Card({ className = '', children, ...props }: CardProps) {
  return (
    <div
      {...props}
      className={['rounded-md border border-brand-line bg-white shadow-soft', className]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </div>
  )
}
