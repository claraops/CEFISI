import type { ReactNode } from 'react'

type SectionHeadingProps = {
  id?: string
  eyebrow?: string
  title: string
  description?: string
  className?: string
  actions?: ReactNode
  inverted?: boolean
}

export function SectionHeading({
  id,
  eyebrow,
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
      <div className="flex max-w-3xl flex-col gap-3">
        {eyebrow ? (
          <p
            className={[
              'inline-flex w-fit items-center gap-2 text-[11px] font-bold tracking-[0.2em] uppercase',
              inverted ? 'text-sky-300' : 'text-sky-700',
            ].join(' ')}
          >
            <span
              className={[
                'h-px w-7',
                inverted ? 'bg-sky-300/70' : 'bg-sky-500/60',
              ].join(' ')}
              aria-hidden="true"
            />
            {eyebrow}
          </p>
        ) : null}
        <h2
          id={id}
          className={[
            'text-3xl leading-[1.15] font-bold tracking-[-0.03em] md:text-[2.35rem]',
            inverted ? 'text-white' : 'text-ink',
          ].join(' ')}
        >
          {title}
        </h2>
        {description ? (
          <p
            className={[
              'text-base leading-7',
              inverted ? 'text-sky-100/75' : 'text-brand-muted',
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
