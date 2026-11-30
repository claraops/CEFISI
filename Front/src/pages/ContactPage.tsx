import {
  ArrowRight,
  CalendarDays,
  Car,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  TrainFront,
} from 'lucide-react'
import { contactAccess, contactIntro, contactMeeting } from '@/data/contact'
import { useSettings } from '@/lib/content'
import { usePageMeta } from '@/lib/usePageMeta'
import { ContactForm } from '@/components/contact/ContactForm'
import { ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'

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

  return (
    <Container className="flex flex-col gap-8 py-6 md:gap-10 md:py-10">
      <PageHeader
        eyebrow="Contact"
        title="Parlons de votre projet"
        description={contactIntro}
        breadcrumbs={[{ label: 'Contact' }]}
        actions={
          <ButtonLink href={phoneHref} variant="inverse" size="lg">
            <Phone className="size-4" aria-hidden="true" />
            {settings.telephone}
          </ButtonLink>
        }
      >
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-sky-100/85">
            <MapPin className="size-3.5 text-sky-300" aria-hidden="true" />
            Créteil · Métro ligne 8
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-sky-100/85">
            Réponse sous 48 h ouvrées
          </span>
        </div>
      </PageHeader>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
        <Card className="flex flex-col gap-5 p-5 md:p-7">
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-bold tracking-tight text-ink">Écrivez-nous</h2>
            <p className="text-sm leading-6 text-brand-muted">
              Une question sur une formation, un financement ou une candidature ? L’équipe vous
              répond dans les meilleurs délais.
            </p>
          </div>
          <ContactForm />
        </Card>

        <div className="flex flex-col gap-5">
          <Card className="overflow-hidden">
            <div className="relative h-64 w-full bg-slate-100 sm:h-72">
              <iframe
                title={contactAccess.mapLabel}
                src={mapEmbedUrl(settings.latitude, settings.longitude)}
                className="absolute inset-0 size-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
            <div className="flex flex-col gap-4 p-5">
              <div className="flex items-start gap-3">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                  <MapPin className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-ink">{contactAccess.title}</h2>
                  <address className="mt-1 text-sm leading-6 font-medium text-brand-muted not-italic">
                    {settings.adresse}
                  </address>
                </div>
              </div>

              <p className="text-sm leading-6 text-brand-muted">{contactAccess.description}</p>

              <ul className="flex flex-col gap-2 text-sm leading-6 text-brand-muted">
                <li className="flex gap-2.5">
                  <TrainFront className="mt-0.5 size-4 shrink-0 text-sky-600" aria-hidden="true" />
                  Métro : Créteil — L’Échat (ligne 8)
                </li>
                <li className="flex gap-2.5">
                  <Car className="mt-0.5 size-4 shrink-0 text-teal-600" aria-hidden="true" />
                  Au pied de l’A4/A86 · parking à proximité
                </li>
              </ul>

              <div className="flex flex-col gap-2 sm:flex-row">
                <ButtonLink href={itineraryUrl} size="sm" fullWidth className="sm:w-auto">
                  <Navigation className="size-4" aria-hidden="true" />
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
                  <ArrowRight className="size-4" aria-hidden="true" />
                </ButtonLink>
              </div>
            </div>
          </Card>

          <Card className="flex flex-col gap-3 bg-brand-surface p-5">
            <div className="flex items-center gap-2">
              <CalendarDays className="size-5 text-sky-700" aria-hidden="true" />
              <h2 className="text-base font-bold text-ink">{contactMeeting.title}</h2>
            </div>
            <p className="text-sm leading-6 text-brand-muted">{contactMeeting.description}</p>
            <ButtonLink
              href={settings.infoMeetingUrl}
              variant="secondary"
              size="sm"
              className="w-fit bg-white"
            >
              S’inscrire à la réunion
              <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          </Card>

          <Card className="flex flex-col gap-3 p-5">
            <h2 className="text-base font-bold text-ink">Nous joindre directement</h2>
            <a
              href={phoneHref}
              className="flex items-center gap-2.5 text-sm leading-6 text-brand-muted transition hover:text-sky-700"
            >
              <Phone className="size-4 shrink-0 text-sky-600" aria-hidden="true" />
              <span>{settings.telephone}</span>
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 text-sm leading-6 text-brand-muted transition hover:text-sky-700"
            >
              <MessageCircle className="size-4 shrink-0 text-teal-600" aria-hidden="true" />
              <span>{settings.whatsapp} · WhatsApp</span>
            </a>
            <a
              href={`mailto:${settings.email}`}
              className="flex items-center gap-2.5 text-sm leading-6 break-all text-brand-muted transition hover:text-sky-700"
            >
              <Mail className="size-4 shrink-0 text-sky-600" aria-hidden="true" />
              <span>{settings.email}</span>
            </a>
          </Card>
        </div>
      </div>
    </Container>
  )
}
