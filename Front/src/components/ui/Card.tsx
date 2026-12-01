import type { HTMLAttributes, ReactNode } from 'react'

type CardProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode
}

export function Card({ className = '', children, ...props }: CardProps) {
  return (
    <div
      {...props}
      className={['rounded border border-brand-line bg-white', className]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </div>
  )
}
