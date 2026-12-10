import { assets } from '@/config/assets'
import { certificationLabels, funding } from '@/data/home'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'

export function FundingSection() {
  return (
    <section id="financement" className="scroll-mt-24 bg-brand-surface py-10 md:py-12">
      <Container className="flex flex-col gap-6">
        <SectionHeading
          title="Financement de la formation"
          description="Plusieurs dispositifs peuvent prendre en charge tout ou partie du parcours. L’équipe vous aide à identifier le montage adapté et à constituer votre dossier."
          actions={
            <ButtonLink to="/contact" variant="secondary">
              Étudier mon financement
            </ButtonLink>
          }
        />

        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="flex flex-col rounded-md bg-ink p-6 text-white shadow-lift md:p-8">
            <p className="text-sm text-white/60">Coût de la formation</p>
            <p className="mt-3 text-4xl font-bold tracking-tight">{funding.amount}</p>
            <p className="mt-1 text-sm text-white/60">{funding.amountWithTax}</p>
            <p className="mt-5 text-sm leading-7 text-white/75">{funding.description}</p>

            <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-white/15 pt-6">
              <span className="rounded bg-white p-2">
                <img
                  src={assets.franceTravail}
                  alt="France Travail"
                  className="h-7 w-auto object-contain"
                  loading="lazy"
                />
              </span>
              <span className="rounded bg-white p-2">
                <img
                  src={assets.regionIleDeFrance}
                  alt="Région Île-de-France"
                  className="h-7 w-auto object-contain"
                  loading="lazy"
                />
              </span>
            </div>
          </div>

          <div className="flex flex-col rounded-md border border-brand-line bg-white p-6 shadow-card md:p-8">
            <h3 className="text-xl font-bold text-ink">Formations reconnues</h3>
            <ul className="mt-5 flex flex-col gap-4">
              {funding.recognition.map((item) => (
                <li key={item} className="flex gap-3 text-sm leading-6 text-brand-muted">
                  <span
                    aria-hidden="true"
                    className="mt-2 size-1.5 shrink-0 rounded-sm bg-primary"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-auto flex flex-wrap items-center gap-4 border-t border-brand-line pt-6">
              <div className="flex items-center gap-4">
                {certificationLabels.map((label) => (
                  <img
                    key={label.name}
                    src={label.src}
                    alt={label.name}
                    width={label.width}
                    height={label.height}
                    className="h-9 w-auto object-contain"
                    loading="lazy"
                  />
                ))}
              </div>
              <ButtonLink to="/contact" size="sm" className="ml-auto">
                Nous contacter
              </ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
