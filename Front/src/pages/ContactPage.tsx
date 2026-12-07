import { contactAccess, contactIntro, contactMeeting } from '@/data/contact'
import { getFaqItems } from '@/data/faq'
import { useSettings } from '@/lib/content'
import { usePageMeta } from '@/lib/usePageMeta'
import { ContactForm } from '@/components/contact/ContactForm'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { FaqAccordion } from '@/components/site/FaqAccordion'

function mapEmbedUrl(latitude: number, longitude: number) {
  const deltaLat = 0.004
  const deltaLon = 0.009
  const bbox = [
    longitude - deltaLon,
    latitude - deltaLat,
    longitude + deltaLon,
    latitude + deltaLat,
  ]
    .map((value) => value.toFixed(6))
    .join('%2C')

  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${latitude}%2C${longitude}`
}

export function ContactPage() {
  usePageMeta({
    title: 'Contact',
    description:
      'Contactez le CEFISI à Créteil : informations sur les formations, les financements et les modalités d’admission. Réunions d’information et formulaire de contact.',
  })

  const settings = useSettings()
  const mapUrl = `https://www.openstreetmap.org/?mlat=${settings.latitude}&mlon=${settings.longitude}#map=17/${settings.latitude}/${settings.longitude}`
  const itineraryUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(settings.adresse)}`
  const phoneHref = `tel:${settings.telephone.replace(/\s/g, '')}`
  const whatsappHref = `https://wa.me/33${settings.whatsapp.replace(/\D/g, '').replace(/^0/, '')}`

  const quickAccess = [
    {
      label: 'Téléphone',
      value: settings.telephone,
      hint: 'Du lundi au vendredi',
      href: phoneHref,
      external: false,
    },
    {
      label: 'E-mail',
      value: settings.email,
      hint: 'Réponse sous 48 h ouvrées',
      href: `mailto:${settings.email}`,
      external: false,
    },
    {
      label: 'WhatsApp',
      value: settings.whatsapp,
      hint: 'Message écrit',
      href: whatsappHref,
      external: true,
    },
  ]

  return (
    <div className="flex flex-col pb-16">
      <PageHeader
        title="Contact"
        description={contactIntro}
        breadcrumbs={[{ label: 'Contact' }]}
        actions={
          <ButtonLink href={phoneHref} variant="secondary">
            {settings.telephone}
          </ButtonLink>
        }
      />

      <div className="bg-brand-surface py-12 md:py-16">
        <Container className="flex flex-col gap-6">
          <div className="grid gap-px overflow-hidden rounded-md border border-brand-line bg-brand-line shadow-card sm:grid-cols-3">
            {quickAccess.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noopener noreferrer' : undefined}
                className="group flex flex-col gap-1 bg-white p-5 transition-colors hover:bg-brand-surface"
              >
                <span className="text-xs font-medium text-brand-muted">{item.label}</span>
                <span className="text-base font-semibold break-words text-ink transition-colors group-hover:text-primary">
                  {item.value}
                </span>
                <span className="text-xs text-brand-muted">{item.hint}</span>
              </a>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
            <section className="rounded-md border border-brand-line bg-white p-6 shadow-card md:p-8">
              <h2 className="text-xl font-bold text-ink">Écrire à l’équipe</h2>
              <p className="mt-1.5 text-sm leading-6 text-brand-muted">
                Une question sur une formation, un financement ou une candidature ? Le formulaire
                est transmis directement au secrétariat.
              </p>
              <div className="mt-6">
                <ContactForm />
              </div>
            </section>

            <div className="flex flex-col gap-6">
              <section className="overflow-hidden rounded-md border border-brand-line bg-white shadow-card">
                <iframe
                  title={contactAccess.mapLabel}
                  src={mapEmbedUrl(settings.latitude, settings.longitude)}
                  className="h-64 w-full border-0 sm:h-72"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
                <div className="flex flex-col gap-4 p-5">
                  <div>
                    <h2 className="text-base font-bold text-ink">{contactAccess.title}</h2>
                    <address className="mt-1 text-sm leading-6 text-brand-muted not-italic">
                      {settings.adresse}
                    </address>
                  </div>

                  <p className="text-sm leading-6 text-brand-muted">{contactAccess.description}</p>

                  <ul className="flex flex-col gap-1 text-sm leading-6 text-brand-muted">
                    {contactAccess.transport.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <ButtonLink href={itineraryUrl} size="sm" fullWidth className="sm:w-auto">
                      Calculer mon itinéraire
                    </ButtonLink>
                    <ButtonLink
                      href={mapUrl}
                      variant="secondary"
                      size="sm"
                      fullWidth
                      className="sm:w-auto"
                    >
                      Ouvrir le plan
                    </ButtonLink>
                  </div>
                </div>
              </section>

              <section className="rounded-md bg-ink p-6 text-white shadow-lift">
                <h2 className="text-base font-bold text-white">{contactMeeting.title}</h2>
                <p className="mt-1.5 text-sm leading-6 text-white/70">
                  {contactMeeting.description}
                </p>
                <ButtonLink
                  href={settings.infoMeetingUrl}
                  variant="light"
                  size="sm"
                  className="mt-4"
                >
                  S’inscrire à la réunion
                </ButtonLink>
              </section>
            </div>
          </div>

          <section className="mt-6 flex flex-col gap-6">
            <SectionHeading
              title="Questions fréquentes"
              description="Une réponse rapide aux questions les plus courantes avant de nous écrire."
            />
            <FaqAccordion
              items={getFaqItems(['prerequis', 'candidature', 'cpf', 'blocs', 'employeur'])}
              defaultOpenId="candidature"
            />
          </section>
        </Container>
      </div>
    </div>
  )
}
