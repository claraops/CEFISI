import { assets } from '@/config/assets'
import { certificationLabels, funding } from '@/data/home'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'

export function FundingSection() {
  return (
    <section id="financement" className="scroll-mt-24 bg-brand-surface py-14 md:py-20">
      <Container className="flex flex-col gap-8">
        <SectionHeading
          title="Financement de la formation"
          description="Plusieurs dispositifs peuvent prendre en charge tout ou partie du parcours. L’équipe vous aide à identifier le montage adapté et à constituer votre dossier."
          actions={
            <ButtonLink to="/contact" variant="secondary">
              Étudier mon financement
            </ButtonLink>
          }
        />

        <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
          <div className="border border-brand-line p-6">
            <p className="text-sm text-brand-muted">Coût de la formation</p>
            <p className="mt-2 text-3xl font-bold text-ink">{funding.amount}</p>
            <p className="mt-1 text-sm text-brand-muted">{funding.amountWithTax}</p>
            <p className="mt-4 text-sm leading-6 text-brand-muted">{funding.description}</p>

            <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-brand-line pt-5">
              <img
                src={assets.franceTravail}
                alt="France Travail"
                className="h-7 w-auto object-contain"
                loading="lazy"
              />
              <img
                src={assets.regionIleDeFrance}
                alt="Région Île-de-France"
                className="h-7 w-auto object-contain"
                loading="lazy"
              />
            </div>
          </div>

          <div className="border border-brand-line p-6">
            <h3 className="text-lg font-bold text-ink">Formations reconnues</h3>
            <ul className="mt-4 flex flex-col gap-2.5">
              {funding.recognition.map((item) => (
                <li key={item} className="text-sm leading-6 text-brand-muted">
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-brand-line pt-5">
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
