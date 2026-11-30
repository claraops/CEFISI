import { ArrowRight, MapPin, ShieldCheck } from 'lucide-react'
import { env } from '@/config/env'
import { Badge } from '@/components/ui/Badge'
import { ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

export function Hero() {
  return (
    <section id="accueil" className="scroll-mt-24">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(340px,560px)] lg:gap-12">
        <div className="animate-rise flex flex-col items-start gap-4">
          <Badge>Le recrutement est ouvert</Badge>

          <h1 className="max-w-3xl text-[2.25rem] leading-[2.75rem] font-semibold tracking-[-0.02em] text-base-content md:text-5xl md:leading-[3.5rem] md:font-bold">
            La reconversion agile en informatique d&apos;entreprise
          </h1>

          <p className="max-w-2xl text-base leading-6 text-muted md:text-lg md:leading-7">
            CEFISI : le CFA aux formations courtes et modulaires. Adaptées aux salariés, aux
            étudiants en recherche d&apos;une réorientation et aux entreprises : gestion de projet,
            pilotage SI, MOA, No Code et Blockchain.
          </p>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <ButtonLink href={env.candidatureUrl} fullWidth className="sm:w-auto">
              Candidater
              <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="#formations" variant="secondary" fullWidth className="sm:w-auto">
              Découvrir les formations
            </ButtonLink>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs leading-4 text-muted">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
              Certifications RNCP
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4 text-primary" aria-hidden="true" />
              Créteil (94)
            </span>
          </div>
        </div>

        <div className="animate-rise animate-rise-delay-1 relative overflow-hidden rounded-[8px] border border-line bg-gradient-to-br from-primary/10 via-base-200 to-base-300 p-5 sm:p-7">
          <div
            aria-hidden="true"
            className="absolute -top-20 -right-20 size-56 rounded-full bg-primary/20 blur-3xl"
          />

          <div className="relative flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-2 text-sm font-medium text-base-content">
                <MapPin className="size-4 text-primary" aria-hidden="true" />
                Créteil · Île-de-France
              </span>
              <Badge variant="outline" className="bg-base-100/70">
                CFA informatique
              </Badge>
            </div>

            <Card className="p-5 shadow-sm">
              <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
                Prochaine rentrée
              </p>
              <p className="mt-2 text-xl leading-7 font-semibold text-base-content">MOA SI</p>
              <p className="mt-1 text-sm leading-5 text-muted">26 octobre 2026 · RNCP 7</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge>Bac+5</Badge>
                <Badge variant="outline">Alternance</Badge>
              </div>
            </Card>

            <div className="grid grid-cols-2 gap-4">
              <Card className="p-4">
                <p className="text-3xl leading-9 font-semibold text-primary">95 %</p>
                <p className="mt-1 text-xs leading-4 text-muted">insertion à 6 mois</p>
              </Card>
              <Card className="p-4">
                <p className="text-3xl leading-9 font-semibold text-primary">3 + 6</p>
                <p className="mt-1 text-xs leading-4 text-muted">mois de parcours</p>
              </Card>
            </div>

            <div className="flex items-start gap-3 rounded-[8px] border border-line bg-base-100/80 p-4">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              <p className="text-sm leading-5 text-base-content">
                Certifications RNCP, éligibles CPF et accessibles par blocs de compétences.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
