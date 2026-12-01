import { ArrowRight, CalendarDays } from 'lucide-react'
import { contactDetails } from '@/data/home'
import { ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

export function InfoMeetingSection() {
  return (
    <section>
      <Card className="flex flex-col gap-5 bg-base-200 p-6 md:flex-row md:items-center lg:p-8">
        <div className="flex flex-1 flex-col gap-2">
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-primary uppercase">
            <CalendarDays className="size-4" aria-hidden="true" />
            Rencontrons-nous
          </p>
          <h2 className="text-[22px] leading-[30px] font-semibold text-base-content">
            Venez nous rencontrer
          </h2>
          <p className="text-base leading-6 text-muted">
            Inscrivez-vous à la prochaine réunion d&apos;information pour découvrir les parcours,
            les financements et les modalités d&apos;admission.
          </p>
        </div>
        <ButtonLink
          href={contactDetails.infoMeetingUrl}
          variant="secondary"
          className="bg-base-100 md:shrink-0"
        >
          S&apos;inscrire à la réunion d&apos;information
          <ArrowRight className="size-4" aria-hidden="true" />
        </ButtonLink>
      </Card>
    </section>
  )
}
