import type { ReactNode } from 'react'
import { Breadcrumbs, type BreadcrumbItem } from '@/components/ui/Breadcrumbs'
import { Container } from '@/components/ui/Container'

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
      className={['relative border-b border-ink bg-ink text-white', className]
        .filter(Boolean)
        .join(' ')}
    >
      <Container className="py-9 md:py-12">
        <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div className="flex min-w-0 flex-col gap-4">
            {breadcrumbs ? <Breadcrumbs items={breadcrumbs} tone="light" /> : null}

            <h1 className="max-w-4xl text-[2rem] leading-[1.06] font-bold tracking-tight text-white sm:text-4xl md:text-[2.6rem]">
              {title}
            </h1>

            {description ? (
              <p className="max-w-2xl text-base leading-7 text-white/70 md:text-lg md:leading-8">
                {description}
              </p>
            ) : null}

            {children}
          </div>

          {actions ? (
            <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0 lg:pb-1">{actions}</div>
          ) : null}
        </div>
      </Container>
    </header>
  )
}
