import { useSiteSettings } from '@/lib/siteSettings'
import { usePublicSettings } from '@/lib/publicSettings'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'

export function InfoMeetingSection() {
  const settings = useSiteSettings()
  const publicSettings = usePublicSettings()
  const meetingUrl = publicSettings.data?.infoMeetingUrl || settings.infoMeetingUrl

  return (
    <section className="py-10 md:py-12">
      <Container>
        <div className="overflow-hidden rounded-md bg-ink text-white shadow-lift">
          <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
            <div className="flex flex-col gap-4 p-6 md:p-8">
              <h2 className="text-2xl leading-tight font-bold text-white md:text-3xl">
                Rencontrer l’équipe avant de candidater
              </h2>
              <p className="max-w-xl text-sm leading-7 text-white/75">
                Des réunions d’information sont organisées régulièrement dans nos locaux, avec une
                présentation des parcours et un temps d’échange avec l’équipe pédagogique.
              </p>
              <div className="mt-1 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href={meetingUrl} variant="light">
                  S’inscrire à une réunion
                </ButtonLink>
                <ButtonLink to="/contact" variant="inverse">
                  Nous écrire
                </ButtonLink>
              </div>
            </div>

            <div className="border-t border-white/15 bg-white/5 p-6 md:p-8 lg:border-t-0 lg:border-l">
              <dl className="flex flex-col gap-5 text-sm">
                <div>
                  <dt className="text-white/55">Adresse</dt>
                  <dd className="mt-1 leading-6 font-medium text-white">{settings.adresse}</dd>
                </div>
                <div>
                  <dt className="text-white/55">Téléphone</dt>
                  <dd className="mt-1 font-medium text-white">
                    <a
                      href={`tel:${settings.telephone.replace(/\s/g, '')}`}
                      className="hover:underline"
                    >
                      {settings.telephone}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-white/55">WhatsApp</dt>
                  <dd className="mt-1 font-medium text-white">{settings.whatsapp}</dd>
                </div>
                <div>
                  <dt className="text-white/55">E-mail</dt>
                  <dd className="mt-1 font-medium break-all text-white">
                    <a href={`mailto:${settings.email}`} className="hover:underline">
                      {settings.email}
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
