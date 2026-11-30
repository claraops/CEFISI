import { partners } from '@/data/home'
import { Container } from '@/components/ui/Container'

function PartnerLogo({ name, src, width, height }: (typeof partners)[number]) {
  return (
    <img
      src={src}
      alt={name}
      width={width}
      height={height}
      className="max-h-10 w-auto shrink-0 object-contain opacity-70 grayscale transition duration-300 hover:opacity-100 hover:grayscale-0"
      loading="lazy"
    />
  )
}

export function PartnersSection() {
  return (
    <section id="partenaires" className="border-b border-brand-line bg-white py-7">
      <Container className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <span className="text-[11px] font-bold tracking-[0.18em] text-slate-400 uppercase">
            Nos réseaux et partenaires
          </span>
          <span className="h-px flex-1 bg-brand-line" aria-hidden="true" />
        </div>

        <div className="mask-fade-x overflow-hidden">
          <div className="flex w-max animate-marquee items-center gap-12 hover:[animation-play-state:paused]">
            {partners.map((partner) => (
              <PartnerLogo key={partner.name} {...partner} />
            ))}
            {partners.map((partner) => (
              <div key={`${partner.name}-clone`} aria-hidden="true">
                <PartnerLogo {...partner} />
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  )
}
