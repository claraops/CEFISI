import {
  CalendarClock,
  ChevronRight,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react'
import { contactAccess, contactIntro, contactMeeting } from '@/data/contact'
import { getFaqItems } from '@/data/faq'
import { env } from '@/config/env'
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

const goodToKnow = [
  'Une réponse écrite sous 48 heures ouvrées.',
  'Un entretien individuel pour valider votre projet.',
  'Un accompagnement sur le financement et le dossier.',
]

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
      icon: Phone,
    },
    {
      label: 'E-mail',
      value: settings.email,
      hint: 'Réponse sous 48 h ouvrées',
      href: `mailto:${settings.email}`,
      external: false,
      icon: Mail,
    },
    {
      label: 'WhatsApp',
      value: settings.whatsapp,
      hint: 'Message écrit',
      href: whatsappHref,
      external: true,
      icon: MessageCircle,
    },
  ]

  return (
    <div className="flex flex-col pb-14">
      <PageHeader
        title="Contact"
        description={contactIntro}
        breadcrumbs={[{ label: 'Contact' }]}
        actions={
          <>
            <ButtonLink href={env.candidatureUrl} variant="light">
              Candidater
            </ButtonLink>
            <ButtonLink href={settings.infoMeetingUrl} variant="inverse">
              Réunion d’information
            </ButtonLink>
          </>
        }
      />

      <div className="border-b border-brand-line bg-white">
        <Container>
          <div className="grid divide-y divide-brand-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {quickAccess.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noopener noreferrer' : undefined}
                className="group flex items-center gap-3.5 px-1 py-4 transition-colors hover:bg-brand-surface sm:px-5"
              >
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded bg-brand-surface text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                  <item.icon className="size-5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-semibold tracking-wide text-brand-muted uppercase">
                    {item.label}
                  </span>
                  <span className="mt-0.5 block truncate text-sm font-bold text-ink">
                    {item.value}
                  </span>
                  <span className="mt-0.5 block text-xs text-brand-muted">{item.hint}</span>
                </span>
                <ChevronRight
                  className="ml-auto size-4 shrink-0 text-slate-300 transition-colors group-hover:text-primary"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>
        </Container>
      </div>

      <div className="bg-brand-surface py-10 md:py-14">
        <Container className="flex flex-col gap-6">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
            <section className="overflow-hidden rounded-md border border-brand-line bg-white shadow-card">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-brand-line px-6 py-5 md:px-7">
                <div>
                  <h2 className="text-xl font-bold text-ink">Écrire à l’équipe</h2>
                  <p className="mt-1 max-w-lg text-sm leading-6 text-brand-muted">
                    Décrivez votre demande : le secrétariat transmet votre message à la bonne
                    personne.
                  </p>
                </div>
                <span className="rounded bg-brand-surface px-2.5 py-1 text-[11px] font-semibold text-brand-muted">
                  Réponse sous 48 h
                </span>
              </div>
              <div className="px-6 py-6 md:px-7">
                <ContactForm />
              </div>
            </section>

            <div className="flex flex-col gap-6">
              <section className="rounded-md bg-ink p-6 text-white shadow-lift md:p-7">
                <div className="flex items-start gap-3.5">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded bg-white/10 text-white">
                    <CalendarClock className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-lg font-bold text-white">{contactMeeting.title}</h2>
                    <p className="mt-1.5 text-sm leading-6 text-white/70">
                      {contactMeeting.description}
                    </p>
                  </div>
                </div>
                <ButtonLink
                  href={settings.infoMeetingUrl}
                  variant="light"
                  size="sm"
                  className="mt-5 w-full sm:w-auto"
                >
                  S’inscrire à la réunion
                </ButtonLink>
              </section>

              <section className="rounded-md border border-brand-line bg-white p-6 shadow-card md:p-7">
                <div className="flex items-center gap-2.5">
                  <Clock className="size-4 text-primary" aria-hidden="true" />
                  <h2 className="text-base font-bold text-ink">Bon à savoir</h2>
                </div>
                <ul className="mt-4 flex flex-col gap-3">
                  {goodToKnow.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm leading-6 text-brand-muted"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 border-t border-brand-line pt-4 text-xs leading-5 text-brand-muted">
                  Accueil du public du lundi au vendredi, 9 h à 17 h.
                </p>
              </section>
            </div>
          </div>

          <section className="overflow-hidden rounded-md border border-brand-line bg-white shadow-card">
            <div className="grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
              <div className="flex flex-col gap-4 p-6 md:p-7">
                <div className="flex items-center gap-2.5">
                  <MapPin className="size-4 text-primary" aria-hidden="true" />
                  <h2 className="text-base font-bold text-ink">{contactAccess.title}</h2>
                </div>

                <address className="text-xl leading-snug font-bold text-ink not-italic">
                  {settings.adresse}
                </address>

                <p className="text-sm leading-6 text-brand-muted">{contactAccess.description}</p>

                <ul className="flex flex-col gap-2 border-t border-brand-line pt-4">
                  {contactAccess.transport.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm leading-6 text-brand-muted"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto flex flex-col gap-2 pt-2 sm:flex-row">
                  <ButtonLink href={itineraryUrl} size="sm">
                    Calculer mon itinéraire
                  </ButtonLink>
                  <ButtonLink href={mapUrl} variant="secondary" size="sm">
                    Ouvrir le plan
                  </ButtonLink>
                </div>
              </div>

              <iframe
                title={contactAccess.mapLabel}
                src={mapEmbedUrl(settings.latitude, settings.longitude)}
                className="h-64 w-full border-0 sm:h-80 lg:h-full lg:min-h-[320px]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start lg:gap-10">
            <div className="flex flex-col gap-3">
              <h2 className="text-2xl leading-tight font-bold text-ink md:text-[1.9rem]">
                Questions fréquentes
              </h2>
              <p className="max-w-md text-sm leading-6 text-brand-muted">
                Une réponse rapide aux questions les plus courantes avant de nous écrire.
              </p>
              <ButtonLink to="/formations" variant="secondary" size="sm" className="mt-1 w-fit">
                Parcourir les formations
              </ButtonLink>
            </div>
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
