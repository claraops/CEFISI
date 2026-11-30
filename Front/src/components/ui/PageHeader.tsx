import type { ReactNode } from 'react'
import { Breadcrumbs, type BreadcrumbItem } from '@/components/ui/Breadcrumbs'

type PageHeaderProps = {
  eyebrow?: string
  title: string
  description?: string
  breadcrumbs?: BreadcrumbItem[]
  children?: ReactNode
  actions?: ReactNode
  className?: string
}

/**
 * Bandeau d'ouverture des pages intérieures : fond profond, halos colorés et
 * typographie d'affichage. Le contenu reste dans la largeur du `Container`.
 */
export function PageHeader({
  eyebrow,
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
        'bg-deep relative isolate overflow-hidden rounded-[2rem] px-6 py-10 text-white md:px-10 md:py-14',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-sky-400/25 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 left-1/4 size-64 rounded-full bg-teal-300/20 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative flex flex-col gap-6">
        {breadcrumbs ? <Breadcrumbs items={breadcrumbs} tone="light" /> : null}

        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="flex max-w-3xl flex-col gap-4">
            {eyebrow ? (
              <p className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-bold tracking-[0.18em] text-sky-200 uppercase backdrop-blur">
                <span className="size-1.5 rounded-full bg-sky-300" aria-hidden="true" />
                {eyebrow}
              </p>
            ) : null}
            <h1 className="text-[2.15rem] leading-[1.08] font-bold tracking-[-0.035em] text-white md:text-5xl">
              {title}
            </h1>
            {description ? (
              <p className="max-w-2xl text-base leading-7 text-sky-100/80 md:text-lg md:leading-8">
                {description}
              </p>
            ) : null}
            {children}
          </div>
          {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
        </div>
      </div>
    </header>
  )
}
