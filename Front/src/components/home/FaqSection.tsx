import { getFaqItems } from '@/data/faq'
import { useSiteSettings } from '@/lib/siteSettings'
import { usePublicSettings } from '@/lib/publicSettings'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { FaqAccordion } from '@/components/site/FaqAccordion'

export function HomeFaqSection() {
  const items = getFaqItems(['prerequis', 'rythme', 'cpf', 'candidature', 'blocs'])
  const settings = useSiteSettings()
  const publicSettings = usePublicSettings()
  const meetingUrl = publicSettings.data?.infoMeetingUrl || settings.infoMeetingUrl

  return (
    <section id="faq" className="scroll-mt-24 bg-brand-surface py-10 md:py-12">
      <Container className="flex flex-col gap-6">
        <SectionHeading
          title="Questions fréquentes"
          description="Les réponses aux questions les plus courantes sur les parcours, les prérequis et le financement."
          actions={
            <ButtonLink to="/contact" variant="secondary">
              Poser une autre question
            </ButtonLink>
          }
        />

        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div className="flex flex-col gap-6 rounded-md bg-ink p-6 text-white shadow-lift">
            <div>
              <h3 className="text-xl font-bold">Besoin d’un conseil personnalisé ?</h3>
              <p className="mt-2 text-sm leading-6 text-white/70">
                Une formation se choisit aussi en fonction de son rythme de vie, de son expérience
                et de son projet professionnel. L’équipe vous répond directement.
              </p>
            </div>

            <dl className="flex flex-col gap-4 border-t border-white/15 pt-5 text-sm">
              <div>
                <dt className="text-white/55">Téléphone</dt>
                <dd className="mt-0.5 font-semibold">
                  <a
                    href={`tel:${settings.telephone.replace(/\s/g, '')}`}
                    className="hover:underline"
                  >
                    {settings.telephone}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-white/55">E-mail</dt>
                <dd className="mt-0.5 font-semibold break-all">
                  <a href={`mailto:${settings.email}`} className="hover:underline">
                    {settings.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-white/55">Admission</dt>
                <dd className="mt-0.5 font-semibold">Dossier en ligne puis entretien</dd>
              </div>
            </dl>

            <div className="mt-auto flex flex-col gap-2 sm:flex-row">
              <ButtonLink to="/contact" variant="light" size="sm">
                Nous écrire
              </ButtonLink>
              <ButtonLink href={meetingUrl} variant="inverse" size="sm">
                Réunion d’information
              </ButtonLink>
            </div>
          </div>

          <FaqAccordion items={items} defaultOpenId="prerequis" />
        </div>
      </Container>
    </section>
  )
}
