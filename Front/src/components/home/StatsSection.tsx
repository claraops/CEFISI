import { assets } from '@/config/assets'
import { keyStats } from '@/data/home'
import { Card } from '@/components/ui/Card'
import { SectionHeading } from '@/components/ui/SectionHeading'

export function StatsSection() {
  return (
    <section id="chiffres-cles" className="flex scroll-mt-24 flex-col gap-6">
      <SectionHeading
        eyebrow="Chiffres clés"
        title="Intégrez en quelques mois le secteur du numérique"
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {keyStats.map((stat) => (
          <Card
            key={`${stat.label}-${stat.detail}`}
            className="flex flex-col gap-1 p-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-sm"
          >
            <p className="text-sm leading-5 text-muted">{stat.label}</p>
            <p className="text-[28px] leading-9 font-semibold text-base-content">{stat.value}</p>
            <p className="text-xs leading-4 text-muted">{stat.detail}</p>
          </Card>
        ))}
      </div>

      <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-[8px] border border-line bg-base-100 p-4">
          <img
            src={assets.analyseInsertion}
            alt="Analyse de l'insertion après formation"
            className="h-auto w-full object-contain"
            loading="lazy"
          />
        </div>
        <div className="flex flex-col gap-3">
          <h3 className="text-[22px] leading-[30px] font-semibold text-base-content">
            Analyse de l&apos;insertion après formation
          </h3>
          <p className="text-base leading-6 text-muted">
            Des formations intensives, basées sur la pratique et les projets, qui rendent
            opérationnel en quelques mois. Les diplômés connaissent ensuite une belle évolution dans
            un secteur en pleine expansion.
          </p>
        </div>
      </div>
    </section>
  )
}
