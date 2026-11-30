import { ArrowRight, Award, CalendarDays, MapPin, ShieldCheck, Sparkles, Users } from 'lucide-react'
import { assets } from '@/config/assets'
import { env } from '@/config/env'
import { usePublicTeam, usePublishedFormations } from '@/lib/content'
import { Badge } from '@/components/ui/Badge'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'

export function Hero() {
  const team = usePublicTeam()
  const formations = usePublishedFormations()
  const nextFormation = formations.find((formation) => formation.status === 'open') ?? formations[0]
  const portraits = team.slice(0, 4)

  return (
    <section id="accueil" className="bg-deep relative isolate overflow-hidden text-white">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-32 -left-24 size-[28rem] rounded-full bg-sky-500/25 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-1/3 -right-32 size-[30rem] rounded-full bg-teal-400/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 left-1/3 size-72 rounded-full bg-amber-400/10 blur-3xl"
        aria-hidden="true"
      />

      <Container className="relative py-12 md:py-16 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14">
          <div className="animate-rise flex flex-col items-start gap-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.16em] uppercase backdrop-blur">
                <span className="size-1.5 animate-pulse rounded-full bg-emerald-300" aria-hidden="true" />
                Rentrées 2026 ouvertes
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-[11px] font-medium text-sky-100/80">
                <MapPin className="size-3.5" aria-hidden="true" />
                Créteil · Île-de-France
              </span>
            </div>

            <h1 className="text-[2.6rem] leading-[1.02] font-extrabold tracking-[-0.045em] text-white sm:text-5xl lg:text-[4.1rem]">
              La reconversion agile en{' '}
              <span className="text-gradient">informatique d&apos;entreprise</span>.
            </h1>

            <p className="max-w-xl text-base leading-7 text-sky-100/80 md:text-lg md:leading-8">
              Le CFA aux formations courtes et modulaires pour les salariés, les étudiants en
              reconversion et les entreprises. Gestion de projet, pilotage SI, MOA, développement,
              No Code et Blockchain.
            </p>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <ButtonLink href={env.candidatureUrl} size="lg" fullWidth className="sm:w-auto">
                Candidater
                <ArrowRight className="size-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink
                to="/formations"
                variant="inverse"
                size="lg"
                fullWidth
                className="sm:w-auto"
              >
                Découvrir les formations
              </ButtonLink>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-xs font-medium text-sky-100/70">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-sky-300" aria-hidden="true" />
                Certifié Qualiopi
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Award className="size-4 text-teal-300" aria-hidden="true" />
                RNCP 6 &amp; 7
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="size-4 text-amber-300" aria-hidden="true" />
                Éligible CPF
              </span>
            </div>

            {team.length > 0 ? (
              <div className="mt-1 flex items-center gap-3">
                <div className="flex -space-x-3">
                  {portraits.map((member) => (
                    <img
                      key={member.id}
                      src={member.photo}
                      alt=""
                      className="size-10 rounded-full border-2 border-white/80 object-cover shadow-md"
                      loading="lazy"
                    />
                  ))}
                </div>
                <p className="text-xs leading-4 text-sky-100/70">
                  <span className="font-semibold text-white">{team.length} experts</span> des SI et
                  de la formation
                  <br />
                  vous accompagnent au quotidien.
                </p>
              </div>
            ) : null}
          </div>

          <div className="animate-rise animate-rise-delay-1 relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-br from-sky-400/25 via-transparent to-teal-300/20 blur-2xl" aria-hidden="true" />

            <div className="relative grid grid-cols-2 gap-3 rotate-[-2deg]">
              {portraits.map((member, index) => (
                <figure
                  key={member.id}
                  className={[
                    'group relative overflow-hidden rounded-[1.5rem] border border-white/15 bg-white/5 shadow-2xl',
                    index % 2 === 1 ? 'translate-y-5' : '',
                  ].join(' ')}
                >
                  <img
                    src={member.photo}
                    alt={`${member.name}, ${member.role}`}
                    className="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                    loading={index === 0 ? 'eager' : 'lazy'}
                  />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 via-ink/40 to-transparent p-3 pt-10">
                    <p className="text-sm font-semibold text-white">{member.name}</p>
                    <p className="text-[11px] leading-4 text-sky-100/75">{member.role}</p>
                  </figcaption>
                </figure>
              ))}
            </div>

            <div className="absolute -bottom-4 -left-3 z-10 w-[13.5rem] rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-xl sm:-left-6">
              <p className="text-[10px] font-bold tracking-[0.16em] text-sky-200 uppercase">
                Insertion à 6 mois
              </p>
              <p className="mt-1 text-3xl font-extrabold tracking-tight text-white">95 %</p>
              <p className="text-[11px] text-sky-100/70">Promotion 2021 · analyse CEFISI</p>
            </div>

            <div className="absolute -top-4 -right-2 z-10 hidden w-44 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-xl sm:block">
              <p className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-amber-200 uppercase">
                <CalendarDays className="size-3.5" aria-hidden="true" />
                Prochaine rentrée
              </p>
              <p className="mt-1 text-sm font-semibold text-white">
                {nextFormation?.nextSession ?? '26 octobre 2026'}
              </p>
              <p className="text-[11px] text-sky-100/70">
                {nextFormation?.shortTitle ?? 'MOA en SI'}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { value: '3 + 6', label: 'mois en centre et en entreprise' },
            { value: '95 %', label: 'de réussite et d’insertion' },
            { value: '38 k€', label: 'de salaire moyen après formation' },
            { value: '4', label: 'parcours certifiants RNCP' },
          ].map((stat) => (
            <div key={stat.label} className="flex items-baseline gap-3">
              <span className="text-2xl font-bold tracking-tight text-white lg:text-3xl">
                {stat.value}
              </span>
              <span className="max-w-[10rem] text-xs leading-4 text-sky-100/65">{stat.label}</span>
            </div>
          ))}
        </div>
      </Container>

      <div className="relative border-t border-white/10">
        <Container className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4 text-xs text-white/50">
          <span className="inline-flex items-center gap-1.5 font-semibold text-white/70">
            <Users className="size-4 text-sky-300" aria-hidden="true" />
            Une équipe de professionnels
          </span>
          <img src={assets.qualiopi} alt="Qualiopi" className="h-7 w-auto rounded bg-white px-2 py-1" loading="lazy" />
          <img src={assets.franceTravail} alt="France Travail" className="h-7 w-auto rounded bg-white px-2 py-1" loading="lazy" />
          <img src={assets.regionIleDeFrance} alt="Région Île-de-France" className="h-7 w-auto rounded bg-white px-2 py-1" loading="lazy" />
          <span className="ml-auto hidden items-center gap-2 sm:inline-flex">
            <Badge variant="inverse">Organisme certifié</Badge>
            <Badge variant="inverse">Formation professionnelle continue</Badge>
          </span>
        </Container>
      </div>
    </section>
  )
}
