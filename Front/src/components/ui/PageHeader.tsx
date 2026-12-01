import type { ReactNode } from 'react'
import { Breadcrumbs, type BreadcrumbItem } from '@/components/ui/Breadcrumbs'

type PageHeaderProps = {
  title: string
  description?: string
  breadcrumbs?: BreadcrumbItem[]
  children?: ReactNode
  actions?: ReactNode
  className?: string
}

export function PageHeader({
  title,
  description,
  breadcrumbs,
  children,
  actions,
  className = '',
}: PageHeaderProps) {
  return (
    <header
      className={[
        'border-b border-brand-line bg-brand-surface',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="mx-auto w-full max-w-[1280px] px-4 py-8 sm:px-6 md:px-8 md:py-10 lg:px-10">
        <div className="flex flex-col gap-4">
          {breadcrumbs ? <Breadcrumbs items={breadcrumbs} /> : null}

          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="flex max-w-3xl flex-col gap-3">
              <h1 className="text-3xl leading-tight font-bold text-ink md:text-4xl">{title}</h1>
              {description ? (
                <p className="text-sm leading-6 text-brand-muted md:text-base md:leading-7">
                  {description}
                </p>
              ) : null}
              {children}
            </div>
            {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
          </div>
        </div>
      </div>
    </header>
  )
}
