import { useSettings } from '@/lib/content'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'

export function InfoMeetingSection() {
  const settings = useSettings()

  return (
    <section className="py-14 md:py-20">
      <Container>
        <div className="grid gap-8 border border-brand-line bg-brand-surface p-6 md:p-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold text-ink md:text-3xl">
              Rencontrer l’équipe avant de candidater
            </h2>
            <p className="max-w-2xl text-sm leading-6 text-brand-muted">
              Des réunions d’information sont organisées régulièrement dans nos locaux, avec une
              présentation des parcours et un temps d’échange avec l’équipe pédagogique.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={settings.infoMeetingUrl}>S’inscrire à une réunion</ButtonLink>
              <ButtonLink to="/contact" variant="secondary">
                Nous écrire
              </ButtonLink>
            </div>
          </div>

          <dl className="flex flex-col gap-4 border-t border-brand-line pt-6 text-sm lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <div>
              <dt className="text-brand-muted">Adresse</dt>
              <dd className="mt-0.5 leading-6 text-ink">{settings.adresse}</dd>
            </div>
            <div>
              <dt className="text-brand-muted">Téléphone</dt>
              <dd className="mt-0.5 text-ink">{settings.telephone}</dd>
            </div>
            <div>
              <dt className="text-brand-muted">WhatsApp</dt>
              <dd className="mt-0.5 text-ink">{settings.whatsapp}</dd>
            </div>
          </dl>
        </div>
      </Container>
    </section>
  )
}
