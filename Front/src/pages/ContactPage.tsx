import { contactAccess, contactIntro, contactMeeting } from '@/data/contact'
import { useSettings } from '@/lib/content'
import { usePageMeta } from '@/lib/usePageMeta'
import { ContactForm } from '@/components/contact/ContactForm'
import { ButtonLink } from '@/components/ui/Button'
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
                <li>Métro : Créteil — L’Échat (ligne 8)</li>
                <li>Au pied de l’A4 et de l’A86, parking à proximité</li>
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

          <section className="border border-brand-line p-5">
            <h2 className="text-base font-bold text-ink">Nous joindre</h2>
            <dl className="mt-3 flex flex-col gap-3 text-sm">
              <div>
                <dt className="text-brand-muted">Téléphone</dt>
                <dd>
                  <a href={phoneHref} className="text-ink hover:text-primary">
                    {settings.telephone}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-brand-muted">WhatsApp</dt>
                <dd>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-ink hover:text-primary"
                  >
                    {settings.whatsapp}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-brand-muted">E-mail</dt>
                <dd>
                  <a href={`mailto:${settings.email}`} className="break-all text-ink hover:text-primary">
                    {settings.email}
                  </a>
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </Container>
    </div>
  )
}
