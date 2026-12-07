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
          'flex flex-wrap items-center gap-2 text-xs leading-4',
          isLight ? 'text-white/65' : 'text-brand-muted',
        ].join(' ')}
      >
        <li>
          <Link to="/" className={isLight ? 'hover:text-white' : 'hover:text-primary'}>
            Accueil
          </Link>
        </li>
        {items.map((item, index) => {
          const isLast = index === items.length - 1

          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-2">
              <span aria-hidden="true">/</span>
              {item.to && !isLast ? (
                <Link
                  to={item.to}
                  className={isLight ? 'hover:text-white' : 'hover:text-primary'}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={isLast ? (isLight ? 'text-white' : 'text-ink') : undefined}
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
