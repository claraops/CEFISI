import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { assets } from '@/config/assets'
import { certificationLabels, contactDetails, footerColumns, type FooterLink } from '@/data/home'
import { Container } from '@/components/ui/Container'

function FooterLinkItem({ link }: { link: FooterLink }) {
  const className =
    'text-sm leading-5 text-neutral-content/80 transition hover:text-neutral-content'

  if (link.disabled) {
    return (
      <span
        className={`${className} cursor-not-allowed opacity-50`}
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
    </a>
  )
}

export function Footer() {
  return (
    <footer className="bg-neutral text-neutral-content">
      <Container className="py-8 lg:py-12">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.15fr_1.35fr]">
          <div className="flex flex-col gap-4">
            <Link to="/" className="w-fit rounded-[4px]" aria-label="CEFISI, accueil">
              <span className="block w-fit rounded-[4px] bg-base-100 p-3">
                <img
                  src={assets.logo}
                  alt="CEFISI"
                  className="h-12 w-[96px] object-contain lg:h-[60px] lg:w-[120px]"
                  loading="lazy"
                />
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-5 text-neutral-content/80">
              CFA aux formations courtes et modulaires en informatique d&apos;entreprise. Créteil
              (94).
            </p>
          </div>

          {footerColumns.map((column) => (
            <div key={column.title} className="flex flex-col gap-3">
              <p className="text-sm leading-5 font-medium">{column.title}</p>
              <div className="flex flex-col gap-2">
                {column.links.map((link) => (
                  <FooterLinkItem key={link.label} link={link} />
                ))}
              </div>
            </div>
          ))}

          <div className="flex flex-col gap-3">
            <p className="text-sm leading-5 font-medium">Contact</p>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contactDetails.address)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex gap-2 text-sm leading-5 text-neutral-content/80 transition hover:text-neutral-content"
            >
              <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{contactDetails.address}</span>
            </a>
            <a
              href={contactDetails.phoneHref}
              className="flex items-center gap-2 text-sm leading-5 text-neutral-content/80 transition hover:text-neutral-content"
            >
              <Phone className="size-4 shrink-0" aria-hidden="true" />
              <span>{contactDetails.phone}</span>
            </a>
            <a
              href={contactDetails.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm leading-5 text-neutral-content/80 transition hover:text-neutral-content"
            >
              <MessageCircle className="size-4 shrink-0" aria-hidden="true" />
              <span>{contactDetails.whatsapp} · WhatsApp</span>
            </a>
            <a
              href={contactDetails.emailHref}
              className="flex items-center gap-2 text-sm leading-5 break-all text-neutral-content/80 transition hover:text-neutral-content"
            >
              <Mail className="size-4 shrink-0" aria-hidden="true" />
              <span>{contactDetails.email}</span>
            </a>
            <Link
              to="/contact"
              className="text-sm leading-5 font-medium text-neutral-content transition hover:text-primary"
            >
              Nous écrire via le formulaire
            </Link>
          </div>
        </div>

        <div className="my-8 h-px w-full bg-neutral-content/20" />

        <div className="flex flex-col gap-6 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-5">
            {certificationLabels.map((label) => (
              <img
                key={label.name}
                src={label.src}
                alt={label.name}
                width={label.width}
                height={label.height}
                className="object-contain"
                loading="lazy"
              />
            ))}
          </div>
          <p className="text-xs leading-4 text-neutral-content/80 md:ml-auto">
            © 2026 CEFISI. Tous droits réservés.
          </p>
        </div>
      </Container>
    </footer>
  )
}
