import { partners } from '@/data/home'
import { Container } from '@/components/ui/Container'

export function PartnersSection() {
  return (
    <section id="partenaires" className="border-b border-brand-line bg-white py-8">
      <Container className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between md:gap-10">
        <div className="max-w-xs">
          <h2 className="text-sm font-semibold text-ink">Partenaires et réseaux</h2>
          <p className="mt-1 text-xs leading-5 text-brand-muted">
            Ils accompagnent nos formations et nos candidats.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-10 gap-y-5">
          {partners.map((partner) => (
            <img
              key={partner.name}
              src={partner.src}
              alt={partner.name}
              width={partner.width}
              height={partner.height}
              className="max-h-8 w-auto object-contain opacity-70 grayscale transition duration-150 hover:opacity-100 hover:grayscale-0"
              loading="lazy"
            />
          ))}
        </div>
      </Container>
    </section>
  )
}
