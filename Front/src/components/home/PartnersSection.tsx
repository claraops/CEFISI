import { partners } from '@/data/home'
import { SectionHeading } from '@/components/ui/SectionHeading'

export function PartnersSection() {
  return (
    <section id="partenaires" className="flex scroll-mt-24 flex-col gap-4">
      <SectionHeading
        eyebrow="Notre écosystème"
        title="Nos réseaux et partenaires"
        description="Une équipe pédagogique engagée, entourée de partenaires qui accompagnent les candidats avant, pendant et après leur formation."
      />

      <div className="flex flex-wrap items-center gap-x-12 gap-y-6">
        {partners.map((partner) => (
          <img
            key={partner.name}
            src={partner.src}
            alt={partner.name}
            width={partner.width}
            height={partner.height}
            className="max-w-full object-contain"
            loading="lazy"
          />
        ))}
      </div>
    </section>
  )
}
