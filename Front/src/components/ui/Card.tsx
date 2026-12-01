import type { HTMLAttributes, ReactNode } from 'react'

type CardProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode
}

export function Card({ className = '', children, ...props }: CardProps) {
  return (
    <div
      {...props}
      className={['rounded-[8px] border border-line bg-base-100', className]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </div>
  )
}
