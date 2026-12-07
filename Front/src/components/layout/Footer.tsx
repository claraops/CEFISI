import { Link } from 'react-router-dom'
import { assets } from '@/config/assets'
import { env } from '@/config/env'
import { certificationLabels, footerColumns, type FooterLink } from '@/data/home'
import { useSettings } from '@/lib/content'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'

function FooterLinkItem({ link }: { link: FooterLink }) {
  const className = 'text-sm leading-6 text-white/65 transition-colors hover:text-white'

  if (link.disabled) {
    return (
      <span className={`${className} cursor-not-allowed opacity-50`} aria-disabled="true">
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
  const settings = useSettings()

  return (
    <footer className="bg-ink text-white">
      <div className="bg-primary">
        <Container className="flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-xl leading-tight font-bold text-white md:text-2xl">
              Un projet de reconversion ou de montée en compétences ?
            </h2>
            <p className="mt-2 text-sm leading-6 text-white/80">
              L’équipe vous aide à choisir le parcours adapté et à préparer votre candidature ou
              votre dossier de financement.
            </p>
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row md:shrink-0">
            <ButtonLink href={env.candidatureUrl} variant="light">
              Candidater
            </ButtonLink>
            <ButtonLink to="/contact" variant="inverse">
              Nous contacter
            </ButtonLink>
          </div>
        </Container>
      </div>

      <Container>
        <div className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.4fr_0.7fr_0.7fr_1fr]">
          <div className="flex flex-col gap-4">
            <Link to="/" className="w-fit" aria-label="CEFISI, accueil">
              <span className="block w-fit rounded bg-white p-2">
                <img
                  src={assets.logo}
                  alt="CEFISI"
                  className="h-9 w-auto object-contain"
                  loading="lazy"
                />
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-6 text-white/65">
              CFA aux formations courtes et modulaires en informatique d&apos;entreprise. Les
              formations sont dispensées à Créteil, en présentiel.
            </p>
            <a
              href={settings.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-fit text-sm font-medium text-white/80 transition-colors hover:text-white"
            >
              LinkedIn
            </a>
          </div>

          {footerColumns.map((column) => (
            <div key={column.title} className="flex flex-col gap-3">
              <p className="text-sm font-semibold text-white">{column.title}</p>
              <div className="flex flex-col gap-1.5">
                {column.links.map((link) => (
                  <FooterLinkItem key={link.label} link={link} />
                ))}
              </div>
            </div>
          ))}

          <div className="flex flex-col gap-3">
            <p className="text-sm font-semibold text-white">Contact</p>
            <address className="text-sm leading-6 text-white/65 not-italic">
              {settings.adresse}
            </address>
            <a
              href={`tel:${settings.telephone.replace(/\s/g, '')}`}
              className="text-sm leading-6 text-white/65 transition-colors hover:text-white"
            >
              {settings.telephone}
            </a>
            <a
              href={`https://wa.me/33${settings.whatsapp.replace(/\D/g, '').replace(/^0/, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm leading-6 text-white/65 transition-colors hover:text-white"
            >
              WhatsApp : {settings.whatsapp}
            </a>
            <a
              href={`mailto:${settings.email}`}
              className="text-sm leading-6 break-all text-white/65 transition-colors hover:text-white"
            >
              {settings.email}
            </a>
            <Link
              to="/contact"
              className="mt-1 w-fit text-sm font-medium text-white underline underline-offset-4"
            >
              Formulaire de contact
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-6 border-t border-white/15 py-6 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-3">
            {certificationLabels.map((label) => (
              <span key={label.name} className="rounded bg-white px-2.5 py-1.5">
                <img
                  src={label.src}
                  alt={label.name}
                  width={label.width}
                  height={label.height}
                  className="h-7 w-auto object-contain"
                  loading="lazy"
                />
              </span>
            ))}
          </div>
          <div className="flex flex-col gap-1 text-xs leading-5 text-white/50 lg:ml-auto lg:items-end">
            <p>© 2026 CEFISI. Tous droits réservés.</p>
            <p className="flex flex-wrap gap-4">
              <Link to="/mentions-legales" className="transition-colors hover:text-white">
                Mentions légales
              </Link>
              <Link
                to="/politique-de-confidentialite"
                className="transition-colors hover:text-white"
              >
                Politique de confidentialité
              </Link>
              <Link to="/plan-du-site" className="transition-colors hover:text-white">
                Plan du site
              </Link>
            </p>
          </div>
        </div>
      </Container>
    </footer>
  )
}
