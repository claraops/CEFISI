import { useState } from 'react'
import { Plus } from 'lucide-react'
import { AdminPageHeader } from '@/components/admin/AdminUI'
import { PagesAdmin } from '@/components/admin/PagesAdmin'
import { SessionsAdmin } from '@/components/admin/SessionsAdmin'
import { TrainingsAdmin } from '@/components/admin/TrainingsAdmin'
import { Button } from '@/components/ui/Button'

const tabs = [
  { id: 'formations', label: 'Formations' },
  { id: 'sessions', label: 'Rentrées' },
  { id: 'pages', label: 'Pages' },
] as const

export function ContentAdminPage() {
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('formations')
  const [createTraining, setCreateTraining] = useState(0)

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Formations, rentrées et pages"
        description="Publiez les parcours, mettez-les en avant et tenez à jour le calendrier des sessions et les pages éditoriales."
        actions={
          tab === 'formations' ? (
            <Button size="sm" onClick={() => setCreateTraining((n) => n + 1)}>
              <Plus className="size-4" aria-hidden="true" />
              Nouvelle formation
            </Button>
          ) : null
        }
      />

      <div className="flex w-fit gap-1 rounded border border-brand-line bg-white p-1">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            aria-pressed={tab === item.id}
            className={[
              'inline-flex min-h-[44px] items-center rounded px-3 text-[13px] font-semibold transition sm:min-h-0 sm:py-1.5',
              tab === item.id ? 'bg-primary text-white' : 'text-slate-500 hover:text-ink',
            ].join(' ')}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'formations' ? <TrainingsAdmin createSignal={createTraining} /> : null}
      {tab === 'sessions' ? <SessionsAdmin /> : null}
      {tab === 'pages' ? <PagesAdmin /> : null}
    </div>
  )
}
