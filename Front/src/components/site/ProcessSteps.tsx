type ProcessStep = {
  title: string
  description: string
}

type ProcessStepsProps = {
  steps: ProcessStep[]
  columns?: 2 | 4
  className?: string
}

export function ProcessSteps({ steps, columns = 4, className = '' }: ProcessStepsProps) {
  const columnClassName = columns === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-4'

  return (
    <ol className={['grid gap-x-6 gap-y-8', columnClassName, className].filter(Boolean).join(' ')}>
      {steps.map((step, index) => (
        <li key={step.title} className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded bg-ink text-xs font-bold text-white">
              {index + 1}
            </span>
            <span aria-hidden="true" className="h-px flex-1 bg-brand-line" />
          </div>
          <h3 className="text-base font-bold text-ink">{step.title}</h3>
          <p className="text-sm leading-6 text-brand-muted">{step.description}</p>
        </li>
      ))}
    </ol>
  )
}
