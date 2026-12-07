import { useRef, useState } from 'react'
import type { ReactNode } from 'react'

export type TabItem = {
  id: string
  label: string
  content: ReactNode
}

type TabsProps = {
  items: TabItem[]
  ariaLabel: string
}

export function Tabs({ items, ariaLabel }: TabsProps) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? '')
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  if (items.length === 0) {
    return null
  }

  const focusTab = (index: number) => {
    const nextItem = items[(index + items.length) % items.length]
    setActiveId(nextItem.id)
    buttonRefs.current[nextItem.id]?.focus()
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="scrollbar-none flex gap-1 overflow-x-auto rounded-md border border-brand-line bg-brand-surface p-1"
      >
        {items.map((item, index) => {
          const isActive = item.id === activeId

          return (
            <button
              key={item.id}
              ref={(node) => {
                buttonRefs.current[item.id] = node
              }}
              type="button"
              role="tab"
              id={`tab-${item.id}`}
              aria-selected={isActive}
              aria-controls={`panel-${item.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActiveId(item.id)}
              onKeyDown={(event) => {
                if (event.key === 'ArrowRight') {
                  event.preventDefault()
                  focusTab(index + 1)
                } else if (event.key === 'ArrowLeft') {
                  event.preventDefault()
                  focusTab(index - 1)
                } else if (event.key === 'Home') {
                  event.preventDefault()
                  focusTab(0)
                } else if (event.key === 'End') {
                  event.preventDefault()
                  focusTab(items.length - 1)
                }
              }}
              className={[
                'rounded px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors',
                isActive
                  ? 'bg-white text-primary shadow-soft'
                  : 'text-brand-muted hover:bg-white/60 hover:text-ink',
              ].join(' ')}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      {items.map((item) => (
        <div
          key={item.id}
          role="tabpanel"
          id={`panel-${item.id}`}
          aria-labelledby={`tab-${item.id}`}
          hidden={item.id !== activeId}
          tabIndex={0}
          className="pt-7 focus-visible:outline-none"
        >
          {item.content}
        </div>
      ))}
    </div>
  )
}
