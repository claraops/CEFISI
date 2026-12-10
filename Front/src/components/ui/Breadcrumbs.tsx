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
      <div className={['breadcrumbs py-0 text-xs', isLight ? 'text-white/65' : 'text-base-content/70'].join(' ')}>
        <ul>
          <li>
            <Link to="/" className={isLight ? 'hover:text-white' : undefined}>
              Accueil
            </Link>
          </li>
          {items.map((item, index) => {
            const isLast = index === items.length - 1

            return (
              <li key={`${item.label}-${index}`}>
                {item.to && !isLast ? (
                  <Link to={item.to} className={isLight ? 'hover:text-white' : undefined}>
                    {item.label}
                  </Link>
                ) : (
                  <span
                    aria-current={isLast ? 'page' : undefined}
                    className={isLast ? (isLight ? 'text-white' : 'text-base-content') : undefined}
                  >
                    {item.label}
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}
