import { ChevronDown } from 'lucide-react'
import type { FaqItem } from '@/data/faq'

type FaqAccordionProps = {
  items: FaqItem[]
  defaultOpenId?: string
  className?: string
}

export function FaqAccordion({ items, defaultOpenId, className = '' }: FaqAccordionProps) {
  return (
    <div
      className={['divide-y divide-brand-line border-y border-brand-line', className]
        .filter(Boolean)
        .join(' ')}
    >
      {items.map((item) => (
        <details key={item.id} open={item.id === defaultOpenId} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left [&::-webkit-details-marker]:hidden">
            <span className="text-sm leading-6 font-medium text-ink sm:text-base">
              {item.question}
            </span>
            <ChevronDown
              className="size-4 shrink-0 text-brand-muted transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <p className="pr-8 pb-4 text-sm leading-6 text-brand-muted">{item.answer}</p>
        </details>
      ))}
    </div>
  )
}
