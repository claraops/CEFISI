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
  const columnClassName =
    columns === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-4'

  return (
    <ol className={['grid gap-6', columnClassName, className].filter(Boolean).join(' ')}>
      {steps.map((step, index) => (
        <li key={step.title} className="border-t border-brand-line pt-4">
          <p className="text-xs font-medium text-brand-muted">Étape {index + 1}</p>
          <h3 className="mt-1 text-base font-bold text-ink">{step.title}</h3>
          <p className="mt-1 text-sm leading-6 text-brand-muted">{step.description}</p>
        </li>
      ))}
    </ol>
  )
}
