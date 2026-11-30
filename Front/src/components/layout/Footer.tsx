import { ArrowUpRight, Globe, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { assets } from '@/config/assets'
import { certificationLabels, footerColumns, type FooterLink } from '@/data/home'
import { useSettings } from '@/lib/content'
import { Container } from '@/components/ui/Container'

function FooterLinkItem({ link }: { link: FooterLink }) {
  const className =
    'group inline-flex items-center gap-1.5 text-sm leading-6 text-white/65 transition hover:text-white'

  if (link.disabled) {
    return (
      <span
        className={`${className} cursor-not-allowed opacity-40`}
        aria-disabled="true"
        title="Bientôt disponible"
      >
        {link.label}
      </span>
    )
  }

  if (link.to) {
    return (
      <Link to={link.to} className={className}>
        {link.label}
      </Link>
    )
  }

  const isExternal = link.external || /^https?:\/\//.test(link.href ?? '')

  return (
    <a
      href={link.href}
      className={className}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener noreferrer' : undefined}
    >
      {link.label}
      {isExternal ? (
        <ArrowUpRight className="size-3 opacity-0 transition group-hover:opacity-100" aria-hidden="true" />
      ) : null}
    </a>
  )
}

export function Footer() {
  const settings = useSettings()

  return (
    <footer className="bg-deep relative overflow-hidden text-white">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
      <div className="pointer-events-none absolute -top-32 right-0 size-96 rounded-full bg-sky-500/15 blur-3xl" aria-hidden="true" />

      <Container className="relative">
        <div className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.5fr_0.9fr_0.9fr_1.2fr] lg:py-16">
          <div className="flex flex-col gap-5">
            <Link to="/" className="w-fit rounded-xl" aria-label="CEFISI, accueil">
              <span className="block w-fit rounded-xl bg-white p-2.5 shadow-lg">
                <img
                  src={assets.logo}
                  alt="CEFISI"
                  className="h-10 w-auto object-contain"
                  loading="lazy"
                />
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-6 text-white/65">
              CFA aux formations courtes et modulaires en informatique d&apos;entreprise. Une
              pédagogie agile, concrète et humaine, à Créteil.
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href={settings.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex size-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white/75 transition hover:border-white/30 hover:bg-white/10 hover:text-white"
                aria-label="LinkedIn CEFISI"
              >
                <Globe className="size-4" aria-hidden="true" />
              </a>
              <a
                href={`tel:${settings.telephone.replace(/\s/g, '')}`}
                className="inline-flex size-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white/75 transition hover:border-white/30 hover:bg-white/10 hover:text-white"
                aria-label="Appeler le CEFISI"
              >
                <Phone className="size-4" aria-hidden="true" />
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="inline-flex size-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white/75 transition hover:border-white/30 hover:bg-white/10 hover:text-white"
                aria-label="Écrire au CEFISI"
              >
                <Mail className="size-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {footerColumns.map((column) => (
            <div key={column.title} className="flex flex-col gap-3">
              <p className="text-[11px] font-bold tracking-[0.18em] text-sky-300 uppercase">
                {column.title}
              </p>
              <div className="flex flex-col gap-1.5">
                {column.links.map((link) => (
                  <FooterLinkItem key={link.label} link={link} />
                ))}
              </div>
            </div>
          ))}

          <div className="flex flex-col gap-3">
            <p className="text-[11px] font-bold tracking-[0.18em] text-sky-300 uppercase">
              Contact
            </p>
            <a
              href={`https://www.openstreetmap.org/?mlat=${settings.latitude}&mlon=${settings.longitude}#map=17/${settings.latitude}/${settings.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex gap-2.5 rounded-xl border border-white/10 bg-white/5 p-3 text-sm leading-5 text-white/70 transition hover:border-white/25 hover:text-white"
            >
              <MapPin className="mt-0.5 size-4 shrink-0 text-sky-300" aria-hidden="true" />
              <span>{settings.adresse}</span>
            </a>
            <a
              href={`tel:${settings.telephone.replace(/\s/g, '')}`}
              className="flex items-center gap-2.5 text-sm leading-6 text-white/65 transition hover:text-white"
            >
              <Phone className="size-4 shrink-0 text-sky-300" aria-hidden="true" />
              <span>{settings.telephone}</span>
            </a>
            <a
              href={`https://wa.me/33${settings.whatsapp.replace(/\D/g, '').replace(/^0/, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 text-sm leading-6 text-white/65 transition hover:text-white"
            >
              <MessageCircle className="size-4 shrink-0 text-teal-300" aria-hidden="true" />
              <span>{settings.whatsapp} · WhatsApp</span>
            </a>
            <a
              href={`mailto:${settings.email}`}
              className="flex items-center gap-2.5 text-sm leading-6 break-all text-white/65 transition hover:text-white"
            >
              <Mail className="size-4 shrink-0 text-sky-300" aria-hidden="true" />
              <span>{settings.email}</span>
            </a>
            <Link
              to="/contact"
              className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              Formulaire de contact
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-6 border-t border-white/10 py-7 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-6">
            {certificationLabels.map((label) => (
              <span key={label.name} className="rounded-lg bg-white px-3 py-2">
                <img
                  src={label.src}
                  alt={label.name}
                  width={label.width}
                  height={label.height}
                  className="h-8 w-auto object-contain"
                  loading="lazy"
                />
              </span>
            ))}
          </div>
          <p className="text-xs leading-5 text-white/50 lg:ml-auto">
            © 2026 CEFISI. Tous droits réservés. ·{' '}
            <Link to="/mentions-legales" className="transition hover:text-white">
              Mentions légales
            </Link>{' '}
            ·{' '}
            <Link to="/politique-de-confidentialite" className="transition hover:text-white">
              Confidentialité
            </Link>
          </p>
        </div>
      </Container>
    </footer>
  )
}
