import type { HTMLAttributes, ReactNode } from 'react'

type ContainerProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode
}

export function Container({ className = '', children, ...props }: ContainerProps) {
  return (
    <div
      {...props}
      className={['mx-auto w-full max-w-[1280px] px-4 sm:px-6 md:px-8 lg:px-10', className]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </div>
  )
}
