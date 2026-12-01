import { partners } from '@/data/home'
import { Container } from '@/components/ui/Container'

export function PartnersSection() {
  return (
    <section id="partenaires" className="border-b border-brand-line py-6">
      <Container className="flex flex-col gap-4">
        <p className="text-sm text-brand-muted">Partenaires et réseaux</p>
        <div className="flex flex-wrap items-center gap-x-10 gap-y-5">
          {partners.map((partner) => (
            <img
              key={partner.name}
              src={partner.src}
              alt={partner.name}
              width={partner.width}
              height={partner.height}
              className="max-h-9 w-auto object-contain opacity-80 grayscale"
              loading="lazy"
            />
          ))}
        </div>
      </Container>
    </section>
  )
}
