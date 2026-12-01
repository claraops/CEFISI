import { Mail, MessageCircle, Phone } from 'lucide-react'
import { contactAccess, contactIntro, contactMeeting } from '@/data/contact'
import { getFaqItems } from '@/data/faq'
import { useSettings } from '@/lib/content'
import { usePageMeta } from '@/lib/usePageMeta'
import { ContactForm } from '@/components/contact/ContactForm'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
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
      icon: Phone,
      external: false,
    },
    {
      label: 'E-mail',
      value: settings.email,
      hint: 'Réponse sous 48 h ouvrées',
      href: `mailto:${settings.email}`,
      icon: Mail,
      external: false,
    },
    {
      label: 'WhatsApp',
      value: settings.whatsapp,
      hint: 'Message écrit',
      href: whatsappHref,
      icon: MessageCircle,
      external: true,
    },
  ]

  return (
    <div className="flex flex-col gap-10 pb-14">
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

      <Container>
        <div className="grid gap-4 sm:grid-cols-3">
          {quickAccess.map((item) => {
            const Icon = item.icon

            return (
              <a
                key={item.label}
                href={item.href}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noopener noreferrer' : undefined}
                className="flex items-start gap-3 border border-brand-line bg-white p-4 transition-colors hover:border-slate-400"
              >
                <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded bg-sky-soft text-primary">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs text-brand-muted">{item.label}</span>
                  <span className="mt-0.5 block text-sm font-medium break-words text-ink">
                    {item.value}
                  </span>
                  <span className="mt-0.5 block text-xs text-brand-muted">{item.hint}</span>
                </span>
              </a>
            )
          })}
        </div>
      </Container>

      <Container className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
        <section className="border border-brand-line p-5 md:p-7">
          <h2 className="text-xl font-bold text-ink">Écrire à l’équipe</h2>
          <p className="mt-1 text-sm leading-6 text-brand-muted">
            Une question sur une formation, un financement ou une candidature ? Le formulaire est
            transmis directement au secrétariat.
          </p>
          <div className="mt-6">
            <ContactForm />
          </div>
        </section>

        <div className="flex flex-col gap-6">
          <section className="border border-brand-line">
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

          <section className="border border-brand-line bg-brand-surface p-5">
            <h2 className="text-base font-bold text-ink">{contactMeeting.title}</h2>
            <p className="mt-1 text-sm leading-6 text-brand-muted">{contactMeeting.description}</p>
            <ButtonLink
              href={settings.infoMeetingUrl}
              variant="secondary"
              size="sm"
              className="mt-4"
            >
              S’inscrire à la réunion
            </ButtonLink>
          </section>
        </div>
      </Container>

      <Container>
        <section className="flex flex-col gap-6">
          <div className="flex flex-col gap-3 border-b border-brand-line pb-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-3xl">
              <h2 className="text-2xl font-bold text-ink md:text-3xl">Questions fréquentes</h2>
              <p className="mt-2 text-sm leading-6 text-brand-muted">
                Une réponse rapide aux questions les plus courantes avant de nous écrire.
              </p>
            </div>
            <p className="text-sm text-brand-muted">Téléphone du lundi au vendredi</p>
          </div>

          <FaqAccordion
            items={getFaqItems(['prerequis', 'candidature', 'cpf', 'blocs', 'employeur'])}
            defaultOpenId="candidature"
          />
        </section>
      </Container>
    </div>
  )
}
