import { ArrowRight, CalendarDays, Clock, MapPin, MessageCircle, Phone } from 'lucide-react'
import { useSettings } from '@/lib/content'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'

export function InfoMeetingSection() {
  const settings = useSettings()

  return (
    <section className="py-16 md:py-24">
      <Container>
        <div className="bg-deep relative isolate overflow-hidden rounded-[2.5rem] px-6 py-10 text-white md:px-12 md:py-14">
          <div className="bg-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
          <div className="pointer-events-none absolute -top-24 right-1/4 size-80 rounded-full bg-sky-400/25 blur-3xl" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full bg-teal-300/20 blur-3xl" aria-hidden="true" />

          <div className="relative grid items-center gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <div className="flex flex-col gap-5">
              <p className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.16em] text-sky-200 uppercase backdrop-blur">
                <CalendarDays className="size-3.5" aria-hidden="true" />
                Rencontrons-nous
              </p>
              <h2 className="max-w-2xl text-3xl leading-[1.1] font-extrabold tracking-[-0.035em] text-white md:text-[2.75rem]">
                Venez découvrir le CEFISI et poser toutes vos questions.
              </h2>
              <p className="max-w-xl text-sm leading-7 text-sky-100/75 md:text-base">
                Réunions d’information, visites des locaux et échanges avec l’équipe pédagogique :
                nous vous accompagnons dans votre projet de reconversion ou d’alternance.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <ButtonLink href={settings.infoMeetingUrl} size="lg" fullWidth className="sm:w-auto">
                  S’inscrire à la réunion
                  <ArrowRight className="size-4" aria-hidden="true" />
                </ButtonLink>
                <ButtonLink to="/contact" variant="inverse" size="lg" fullWidth className="sm:w-auto">
                  Nous écrire
                </ButtonLink>
              </div>
            </div>

            <div className="flex flex-col gap-3 rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur-xl">
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/10 p-4">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.16em] text-sky-200 uppercase">
                    Prochaine réunion
                  </p>
                  <p className="mt-1 text-lg font-bold text-white">Samedi 12 décembre</p>
                  <p className="inline-flex items-center gap-1.5 text-xs text-sky-100/70">
                    <Clock className="size-3.5" aria-hidden="true" />
                    14 h · sur inscription
                  </p>
                </div>
                <span className="flex size-12 flex-col items-center justify-center rounded-xl bg-white text-ink">
                  <span className="text-lg leading-none font-extrabold">12</span>
                  <span className="text-[9px] font-bold uppercase">déc.</span>
                </span>
              </div>

              <a
                href={`https://www.openstreetmap.org/?mlat=${settings.latitude}&mlon=${settings.longitude}#map=17/${settings.latitude}/${settings.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2.5 rounded-2xl bg-white/5 p-4 text-sm text-sky-100/80 transition hover:bg-white/10 hover:text-white"
              >
                <MapPin className="mt-0.5 size-4 shrink-0 text-sky-300" aria-hidden="true" />
                <span>{settings.adresse}</span>
              </a>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href={`tel:${settings.telephone.replace(/\s/g, '')}`}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
                >
                  <Phone className="size-3.5 text-sky-300" aria-hidden="true" />
                  Appeler
                </a>
                <a
                  href={`https://wa.me/33${settings.whatsapp.replace(/\D/g, '').replace(/^0/, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
                >
                  <MessageCircle className="size-3.5 text-teal-300" aria-hidden="true" />
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
