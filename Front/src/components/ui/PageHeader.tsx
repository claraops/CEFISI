import type { ReactNode } from 'react'
import { Breadcrumbs, type BreadcrumbItem } from '@/components/ui/Breadcrumbs'

type PageHeaderProps = {
  eyebrow?: string
  title: string
  description?: string
  breadcrumbs?: BreadcrumbItem[]
  children?: ReactNode
  className?: string
}

export function PageHeader({
  eyebrow,
  title,
  description,
  breadcrumbs,
  children,
  className = '',
}: PageHeaderProps) {
  return (
    <header
      className={['flex flex-col gap-5 border-b border-line pb-6 md:pb-8', className]
        .filter(Boolean)
        .join(' ')}
    >
      {breadcrumbs ? <Breadcrumbs items={breadcrumbs} /> : null}

      <div className="flex flex-col gap-3">
        {eyebrow ? (
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="max-w-4xl text-[2rem] leading-[2.5rem] font-semibold tracking-[-0.02em] text-base-content md:text-4xl md:leading-[2.75rem] md:font-bold">
          {title}
        </h1>
        {description ? (
          <p className="max-w-3xl text-base leading-6 text-muted md:text-lg md:leading-7">
            {description}
          </p>
        ) : null}
      </div>

      {children}
    </header>
  )
}
