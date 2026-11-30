type SectionHeadingProps = {
  id?: string
  eyebrow?: string
  title: string
  description?: string
  className?: string
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  className = '',
}: SectionHeadingProps) {
  return (
    <div className={['flex flex-col gap-3', className].filter(Boolean).join(' ')}>
      {eyebrow ? (
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">{eyebrow}</p>
      ) : null}
      <h2 id={id} className="text-2xl leading-9 font-semibold text-base-content md:text-[28px]">
        {title}
      </h2>
      {description ? (
        <p className="max-w-3xl text-base leading-6 text-muted">{description}</p>
      ) : null}
    </div>
  )
}
