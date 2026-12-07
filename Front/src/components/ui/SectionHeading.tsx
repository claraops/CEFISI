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
        'flex flex-col gap-4 md:flex-row md:items-end md:justify-between',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="flex max-w-2xl flex-col gap-3">
        <h2
          id={id}
          className={[
            'text-2xl leading-tight font-bold tracking-tight md:text-[1.85rem] md:leading-[1.15]',
            inverted ? 'text-white' : 'text-ink',
          ].join(' ')}
        >
          {title}
        </h2>
        {description ? (
          <p
            className={[
              'text-[15px] leading-7',
              inverted ? 'text-white/70' : 'text-brand-muted',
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
