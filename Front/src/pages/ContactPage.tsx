import { ArrowRight, CalendarDays, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { contactAccess, contactIntro, contactMeeting } from '@/data/contact'
import { contactDetails } from '@/data/home'
import { usePageMeta } from '@/lib/usePageMeta'
import { ContactForm } from '@/components/contact/ContactForm'
import { ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'

export function ContactPage() {
  usePageMeta({
    title: 'Contact',
    description:
      'Contactez le CEFISI à Créteil : informations sur les formations, les financements et les modalités d’admission. Réunions d’information et formulaire de contact.',
  })

  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contactAccess.address)}`

  return (
    <Container className="flex flex-col gap-8 py-8 md:gap-10 md:py-12">
      <PageHeader
        eyebrow="Contact"
        title="Contactez-nous"
        description={contactIntro}
        breadcrumbs={[{ label: 'Contact' }]}
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
        <Card className="flex flex-col gap-5 p-5 md:p-6">
          <div className="flex flex-col gap-1">
            <h2 className="text-[22px] leading-[30px] font-semibold text-base-content">
              Écrivez-nous
            </h2>
            <p className="text-sm leading-5 text-muted">
              Nous vous répondons dans les meilleurs délais. Pour une réponse plus rapide, vous
              pouvez aussi nous appeler.
            </p>
          </div>
          <ContactForm />
        </Card>

        <div className="flex flex-col gap-5">
          <Card className="flex flex-col gap-4 p-5">
            <div className="flex items-center gap-2">
              <MapPin className="size-5 text-primary" aria-hidden="true" />
              <h2 className="text-base leading-6 font-semibold text-base-content">
                {contactAccess.title}
              </h2>
            </div>

            <p className="text-sm leading-5 text-muted">{contactAccess.description}</p>

            <address className="text-sm leading-5 font-medium text-base-content not-italic">
              {contactAccess.address}
            </address>

            <ul className="flex flex-col gap-2">
              {contactAccess.transport.map((line) => (
                <li key={line} className="flex gap-2 text-sm leading-5 text-muted">
                  <span
                    className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                    aria-hidden="true"
                  />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <div className="relative flex min-h-40 items-center justify-center overflow-hidden rounded-[8px] border border-line bg-gradient-to-br from-primary/10 via-base-200 to-base-300 p-4">
              <div
                aria-hidden="true"
                className="absolute -top-10 -right-10 size-32 rounded-full bg-primary/15 blur-2xl"
              />
              <div className="relative flex flex-col items-center gap-2 text-center">
                <span className="inline-flex size-10 items-center justify-center rounded-full bg-base-100 text-primary">
                  <MapPin className="size-5" aria-hidden="true" />
                </span>
                <p className="text-sm leading-5 font-medium text-base-content">Créteil (94)</p>
                <p className="text-xs leading-4 text-muted">{contactAccess.mapLabel}</p>
              </div>
            </div>

            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-[2px] text-sm font-medium text-primary transition hover:underline"
            >
              Ouvrir dans Google Maps
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
          </Card>

          <Card className="flex flex-col gap-3 bg-base-200 p-5">
            <div className="flex items-center gap-2">
              <CalendarDays className="size-5 text-primary" aria-hidden="true" />
              <h2 className="text-base leading-6 font-semibold text-base-content">
                {contactMeeting.title}
              </h2>
            </div>
            <p className="text-sm leading-5 text-muted">{contactMeeting.description}</p>
            <ButtonLink
              href={contactDetails.infoMeetingUrl}
              variant="secondary"
              size="sm"
              className="w-fit bg-base-100"
            >
              S’inscrire à la réunion
              <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          </Card>

          <Card className="flex flex-col gap-3 p-5">
            <h2 className="text-base leading-6 font-semibold text-base-content">Nous joindre</h2>
            <a
              href={contactDetails.phoneHref}
              className="flex items-center gap-2 text-sm leading-5 text-muted transition hover:text-primary"
            >
              <Phone className="size-4 shrink-0" aria-hidden="true" />
              <span>{contactDetails.phone}</span>
            </a>
            <a
              href={contactDetails.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm leading-5 text-muted transition hover:text-primary"
            >
              <MessageCircle className="size-4 shrink-0" aria-hidden="true" />
              <span>{contactDetails.whatsapp} · WhatsApp</span>
            </a>
            <a
              href={contactDetails.emailHref}
              className="flex items-center gap-2 text-sm leading-5 break-all text-muted transition hover:text-primary"
            >
              <Mail className="size-4 shrink-0" aria-hidden="true" />
              <span>{contactDetails.email}</span>
            </a>
          </Card>
        </div>
      </div>
    </Container>
  )
}
