import { Link } from 'react-router-dom'
import { assets } from '@/config/assets'
import { env } from '@/config/env'
import { certificationLabels, footerColumns, type FooterLink } from '@/data/home'
import { useSiteSettings } from '@/lib/siteSettings'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'

function FooterLinkItem({ link }: { link: FooterLink }) {
  const className =
    'text-[12.5px] leading-[19px] text-white/60 transition-colors hover:text-white'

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
  const settings = useSiteSettings()
  // Les liens légaux figurent déjà dans la barre inférieure : on évite le doublon.
  const columns = footerColumns.filter((column) => column.title !== 'Informations légales')

  return (
    <footer className="bg-ink text-white">
      <div className="border-b border-white/10 bg-primary">
        <Container className="flex flex-col gap-3 py-4 md:flex-row md:items-center md:justify-between md:py-5">
          <div className="flex flex-col gap-0.5 md:max-w-2xl">
            <h2 className="text-base leading-snug font-bold text-white md:text-lg">
              Un projet de reconversion ou de montée en compétences ?
            </h2>
            <p className="text-xs leading-5 text-white/75">
              L’équipe vous aide à choisir le parcours adapté et à préparer votre candidature.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row md:shrink-0">
            <ButtonLink href={env.candidatureUrl} variant="light" size="sm">
              Candidater
            </ButtonLink>
            <ButtonLink to="/contact" variant="inverse" size="sm">
              Nous contacter
            </ButtonLink>
          </div>
        </Container>
      </div>

      <Container>
        <div className="grid grid-cols-2 gap-x-6 gap-y-6 py-6 md:grid-cols-4 lg:grid-cols-[1.4fr_0.85fr_0.85fr_1.1fr] lg:gap-8">
          <div className="col-span-2 flex flex-col gap-2.5 md:col-span-1">
            <Link to="/" className="w-fit" aria-label="CEFISI, accueil">
              <span className="block w-fit rounded-sm bg-white p-1.5">
                <img
                  src={assets.logo}
                  alt="CEFISI"
                  className="h-7 w-auto object-contain"
                  loading="lazy"
                />
              </span>
            </Link>
            <p className="max-w-xs text-[12.5px] leading-[19px] text-white/60">
              CFA aux formations courtes et modulaires en informatique d&apos;entreprise, à Créteil.
            </p>
            <a
              href={settings.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-fit text-[12.5px] font-medium text-white/75 transition-colors hover:text-white"
            >
              LinkedIn
            </a>
          </div>

          {columns.map((column) => (
            <div key={column.title} className="flex flex-col gap-2">
              <p className="text-xs font-semibold text-white">{column.title}</p>
              <div className="flex flex-col gap-0.5">
                {column.links.map((link) => (
                  <FooterLinkItem key={link.label} link={link} />
                ))}
              </div>
            </div>
          ))}

          <div className="col-span-2 flex flex-col gap-1 sm:col-span-1">
            <p className="text-xs font-semibold text-white">Contact</p>
            <address className="text-[12.5px] leading-[19px] text-white/60 not-italic">
              {settings.adresse}
            </address>
            <a
              href={`tel:${settings.telephone.replace(/\s/g, '')}`}
              className="text-[12.5px] leading-[19px] text-white/60 transition-colors hover:text-white"
            >
              {settings.telephone}
            </a>
            <a
              href={`https://wa.me/33${settings.whatsapp.replace(/\D/g, '').replace(/^0/, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[12.5px] leading-[19px] text-white/60 transition-colors hover:text-white"
            >
              WhatsApp : {settings.whatsapp}
            </a>
            <a
              href={`mailto:${settings.email}`}
              className="text-[12.5px] leading-[19px] break-all text-white/60 transition-colors hover:text-white"
            >
              {settings.email}
            </a>
            <Link
              to="/contact"
              className="mt-0.5 w-fit text-[12.5px] font-medium text-white underline underline-offset-4"
            >
              Formulaire de contact
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 py-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {certificationLabels.map((label) => (
              <span key={label.name} className="rounded-sm bg-white px-2 py-1">
                <img
                  src={label.src}
                  alt={label.name}
                  width={label.width}
                  height={label.height}
                  className="h-5 w-auto object-contain"
                  loading="lazy"
                />
              </span>
            ))}
          </div>
          <div className="flex flex-col gap-0.5 text-[11px] leading-5 text-white/45 lg:items-end">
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
