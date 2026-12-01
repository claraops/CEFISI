import type { ReactNode } from 'react'

type SectionHeadingProps = {
  id?: string
  title: string
  description?: string
  className?: string
  actions?: ReactNode
  inverted?: boolean
}

export function SectionHeading({
  id,
  title,
  description,
  className = '',
  actions,
  inverted = false,
}: SectionHeadingProps) {
  return (
    <div
      className={[
        'flex flex-col gap-4 border-b pb-5 md:flex-row md:items-end md:justify-between',
        inverted ? 'border-white/20' : 'border-brand-line',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="flex max-w-3xl flex-col gap-2">
        <h2
          id={id}
          className={[
            'text-2xl leading-tight font-bold md:text-3xl',
            inverted ? 'text-white' : 'text-ink',
          ].join(' ')}
        >
          {title}
        </h2>
        {description ? (
          <p
            className={[
              'text-sm leading-6 md:text-base md:leading-7',
              inverted ? 'text-white/75' : 'text-brand-muted',
            ].join(' ')}
          >
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
    </div>
  )
}
