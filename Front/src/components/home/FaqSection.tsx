import { getFaqItems } from '@/data/faq'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { FaqAccordion } from '@/components/site/FaqAccordion'

export function HomeFaqSection() {
  const items = getFaqItems(['prerequis', 'rythme', 'cpf', 'candidature', 'blocs'])

  return (
    <section id="faq" className="scroll-mt-24 bg-brand-surface py-14 md:py-20">
      <Container className="flex flex-col gap-8">
        <SectionHeading
          title="Questions fréquentes"
          description="Les réponses aux questions les plus courantes sur les parcours, les prérequis et le financement."
          actions={
            <ButtonLink to="/contact" variant="secondary">
              Poser une autre question
            </ButtonLink>
          }
        />

        <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:items-start">
          <div className="flex flex-col gap-3">
            <p className="text-sm leading-6 text-brand-muted">
              Une formation se choisit aussi en fonction de son rythme de vie, de son expérience et
              de son projet professionnel. Si vous ne trouvez pas votre réponse, l’équipe vous
              répond directement.
            </p>
            <dl className="flex flex-col divide-y divide-brand-line border-y border-brand-line">
              <div className="py-3">
                <dt className="text-xs text-brand-muted">Réponse par téléphone</dt>
                <dd className="mt-0.5 text-sm font-medium text-ink">Du lundi au vendredi</dd>
              </div>
              <div className="py-3">
                <dt className="text-xs text-brand-muted">Admission</dt>
                <dd className="mt-0.5 text-sm font-medium text-ink">
                  Dossier en ligne puis entretien
                </dd>
              </div>
            </dl>
          </div>

          <FaqAccordion items={items} defaultOpenId="prerequis" />
        </div>
      </Container>
    </section>
  )
}
