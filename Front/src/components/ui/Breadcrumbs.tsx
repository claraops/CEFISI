import { ChevronRight, Home } from 'lucide-react'
import { Link } from 'react-router-dom'

export type BreadcrumbItem = {
  label: string
  to?: string
}

type BreadcrumbsProps = {
  items: BreadcrumbItem[]
  className?: string
  tone?: 'default' | 'light'
}

export function Breadcrumbs({ items, className = '', tone = 'default' }: BreadcrumbsProps) {
  const isLight = tone === 'light'

  return (
    <nav aria-label="Fil d'Ariane" className={className}>
      <ol
        className={[
          'flex flex-wrap items-center gap-1.5 text-xs leading-4',
          isLight ? 'text-white/60' : 'text-brand-muted',
        ].join(' ')}
      >
        <li>
          <Link
            to="/"
            className={[
              'inline-flex items-center gap-1.5 rounded-[2px] transition',
              isLight ? 'hover:text-white' : 'hover:text-sky-700',
            ].join(' ')}
          >
            <Home className="size-3.5" aria-hidden="true" />
            Accueil
          </Link>
        </li>
        {items.map((item, index) => {
          const isLast = index === items.length - 1

          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
              <ChevronRight className="size-3.5 shrink-0 opacity-60" aria-hidden="true" />
              {item.to && !isLast ? (
                <Link
                  to={item.to}
                  className={[
                    'rounded-[2px] transition',
                    isLight ? 'hover:text-white' : 'hover:text-sky-700',
                  ].join(' ')}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={isLast ? (isLight ? 'font-medium text-white' : 'font-medium text-ink') : undefined}
                >
                  {item.label}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
