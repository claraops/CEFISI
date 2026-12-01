import { Check } from 'lucide-react'
import { assets } from '@/config/assets'
import { certificationLabels, funding } from '@/data/home'
import { Card } from '@/components/ui/Card'

export function FundingSection() {
  return (
    <section className="grid scroll-mt-24 gap-6 lg:grid-cols-2">
      <Card className="flex flex-col gap-4 p-6">
        <img src={assets.iconEuro} alt="" className="size-7" aria-hidden="true" />
        <h2 className="text-[22px] leading-[30px] font-semibold text-base-content">
          Des possibilités de prise en charge du financement
        </h2>
        <p className="text-base leading-6 text-muted">{funding.description}</p>
        <div className="mt-auto flex flex-wrap items-center gap-6 pt-2">
          <img
            src={assets.franceTravail}
            alt="France Travail"
            className="size-[72px] object-contain"
            loading="lazy"
          />
          <img
            src={assets.regionIleDeFrance}
            alt="Région Île-de-France"
            className="h-[55px] w-[150px] object-contain"
            loading="lazy"
          />
        </div>
      </Card>

      <Card className="flex flex-col gap-4 p-6">
        <img src={assets.iconShield} alt="" className="size-7" aria-hidden="true" />
        <h2 className="text-[22px] leading-[30px] font-semibold text-base-content">
          Des formations reconnues et de haut niveau
        </h2>
        <ul className="flex flex-col gap-2 text-base leading-6 text-muted">
          {funding.recognition.map((item) => (
            <li key={item} className="flex gap-2">
              <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap items-center gap-5 pt-2">
          {certificationLabels.map((label) => (
            <img
              key={label.name}
              src={label.src}
              alt={label.name}
              width={label.width}
              height={label.height}
              className="object-contain"
              loading="lazy"
            />
          ))}
        </div>
      </Card>
    </section>
  )
}
