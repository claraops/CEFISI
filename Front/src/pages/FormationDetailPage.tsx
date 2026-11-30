import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  Euro,
  GraduationCap,
  Sparkles,
  Wallet,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { env } from '@/config/env'
import { useFormationBySlug } from '@/lib/content'
import { usePageMeta } from '@/lib/usePageMeta'
import { Badge } from '@/components/ui/Badge'
import { ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { Tabs, type TabItem } from '@/components/ui/Tabs'
import { NotFoundPage } from '@/pages/NotFoundPage'

export function FormationDetailPage() {
  const { slug } = useParams()
  const formation = useFormationBySlug(slug)

  usePageMeta({
    title: formation ? formation.shortTitle : 'Formation introuvable',
    description: formation?.tagline,
  })

  if (!formation) {
    return <NotFoundPage />
  }

  return <FormationDetailContent formation={formation} />
}

type FormationDetailContentProps = {
  formation: NonNullable<ReturnType<typeof useFormationBySlug>>
}

function FormationDetailContent({ formation }: FormationDetailContentProps) {
  const isSoon = formation.status === 'soon'

  const keyInfo = [
    { icon: Clock, label: 'Durée', value: formation.duration },
    { icon: GraduationCap, label: 'Niveau', value: formation.level },
    { icon: CalendarDays, label: 'Prochaine session', value: formation.nextSession },
    { icon: Euro, label: 'Coût', value: formation.price },
    { icon: Wallet, label: 'Financement', value: formation.funding },
  ]

  const tabs: TabItem[] = [
    {
      id: 'presentation',
      label: 'Présentation',
      content: (
        <div className="flex flex-col gap-9">
          <section className="flex flex-col gap-3">
            <h2 className="text-2xl font-bold tracking-tight text-ink">Le métier</h2>
            <p className="text-base leading-7 text-brand-muted">{formation.description}</p>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold tracking-tight text-ink">Objectifs de la formation</h2>
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {formation.objectives.map((objective) => (
                <li
                  key={objective}
                  className="flex gap-2.5 rounded-xl border border-brand-line/70 bg-white p-3.5 text-sm leading-6 text-brand-muted"
                >
                  <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-700">
                    <Check className="size-3.5" aria-hidden="true" />
                  </span>
                  <span>{objective}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            <Card className="flex flex-col gap-3 p-5">
              <h3 className="text-base font-bold text-ink">Public et prérequis</h3>
              <ul className="flex flex-col gap-2 text-sm leading-6 text-brand-muted">
                {formation.targetAudience.map((audience) => (
                  <li key={audience} className="flex gap-2.5">
                    <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-sky-500" aria-hidden="true" />
                    <span>{audience}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="flex flex-col gap-3 p-5">
              <h3 className="text-base font-bold text-ink">Prérequis d’admission</h3>
              <ul className="flex flex-col gap-2 text-sm leading-6 text-brand-muted">
                {formation.prerequisites.map((prerequisite) => (
                  <li key={prerequisite} className="flex gap-2.5">
                    <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-teal-500" aria-hidden="true" />
                    <span>{prerequisite}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-2xl font-bold tracking-tight text-ink">Débouchés</h2>
            <ul className="flex flex-wrap gap-2">
              {formation.outcomes.map((outcome) => (
                <li key={outcome}>
                  <Badge variant="outline">{outcome}</Badge>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ),
    },
    {
      id: 'programme',
      label: 'Programme',
      content: (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <h2 className="text-2xl font-bold tracking-tight text-ink">
              Programme et blocs de compétences
            </h2>
            <p className="text-sm leading-6 text-brand-muted">
              {isSoon
                ? 'Le programme détaillé est en cours de finalisation. Les thèmes ci-dessous donnent un aperçu du parcours.'
                : 'Chaque bloc de compétences peut être suivi dans le cadre du parcours complet ou indépendamment, selon votre projet professionnel.'}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {formation.blocks.map((block, index) => (
              <details
                key={block.id}
                open={index === 0}
                className="group overflow-hidden rounded-2xl border border-brand-line bg-white shadow-sm"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center gap-3">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-600 to-cyan-500 text-sm font-bold text-white">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm font-bold text-ink">{block.title}</span>
                  </span>
                  <ChevronDown
                    className="size-4 shrink-0 text-brand-muted transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <div className="border-t border-brand-line px-4 py-4 text-sm leading-6 text-brand-muted sm:pl-[3.75rem]">
                  {block.description}
                </div>
              </details>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: 'evaluation',
      label: 'Évaluation',
      content: (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <h2 className="text-2xl font-bold tracking-tight text-ink">Modalités d’évaluation</h2>
            <p className="text-sm leading-6 text-brand-muted">
              Les compétences sont évaluées tout au long du parcours, puis validées lors de la
              certification finale.
            </p>
          </div>

          <ul className="flex flex-col gap-2">
            {formation.evaluation.map((item) => (
              <li
                key={item}
                className="flex gap-2.5 rounded-xl border border-brand-line/70 bg-white p-3.5 text-sm leading-6 text-brand-muted"
              >
                <Check className="mt-0.5 size-4 shrink-0 text-teal-600" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="bg-deep relative overflow-hidden rounded-2xl p-5 text-white">
            <div className="bg-grid pointer-events-none absolute inset-0 opacity-25" aria-hidden="true" />
            <div className="relative flex gap-3">
              <Sparkles className="mt-0.5 size-5 shrink-0 text-amber-300" aria-hidden="true" />
              <div className="flex flex-col gap-1">
                <h3 className="text-base font-bold text-white">Certification</h3>
                <p className="text-sm leading-6 text-sky-100/80">{formation.certification}</p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'financement',
      label: 'Financement',
      content: (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <h2 className="text-2xl font-bold tracking-tight text-ink">Financer sa formation</h2>
            <p className="text-sm leading-6 text-brand-muted">
              Plusieurs dispositifs peuvent prendre en charge tout ou partie du coût de la
              formation. Notre équipe vous accompagne dans le montage de votre dossier.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="flex flex-col gap-2 p-5">
              <Euro className="size-5 text-sky-600" aria-hidden="true" />
              <h3 className="text-base font-bold text-ink">Coût de la formation</h3>
              <p className="text-sm leading-6 text-brand-muted">{formation.price}</p>
            </Card>
            <Card className="flex flex-col gap-2 p-5">
              <Wallet className="size-5 text-teal-600" aria-hidden="true" />
              <h3 className="text-base font-bold text-ink">Prises en charge possibles</h3>
              <p className="text-sm leading-6 text-brand-muted">{formation.funding}</p>
            </Card>
          </div>

          <ul className="flex flex-col gap-2">
            {formation.funding.split(', ').map((option) => (
              <li key={option} className="flex gap-2.5 text-sm leading-6 text-brand-muted">
                <Check className="mt-0.5 size-4 shrink-0 text-teal-600" aria-hidden="true" />
                <span>{option}</span>
              </li>
            ))}
          </ul>

          <div>
            <ButtonLink to="/contact" variant="secondary">
              Étudier mon financement
              <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          </div>
        </div>
      ),
    },
  ]

  return (
    <Container className="flex flex-col gap-8 py-6 md:gap-10 md:py-10">
      <PageHeader
        breadcrumbs={[{ label: 'Formations', to: '/formations' }, { label: formation.shortTitle }]}
        eyebrow={isSoon ? 'Parcours en préparation' : 'Formation certifiante RNCP'}
        title={formation.title}
        description={formation.tagline}
        actions={
          <>
            {isSoon ? (
              <ButtonLink to="/contact" size="lg">
                Être informé
                <ArrowRight className="size-4" aria-hidden="true" />
              </ButtonLink>
            ) : (
              <ButtonLink href={env.candidatureUrl} size="lg">
                Candidater
                <ArrowRight className="size-4" aria-hidden="true" />
              </ButtonLink>
            )}
            <ButtonLink to="/contact" variant="inverse" size="lg">
              Poser une question
            </ButtonLink>
          </>
        }
      >
        <div className="flex flex-wrap gap-2">
          <Badge variant="inverse">{formation.levelBadge}</Badge>
          <Badge variant="inverse">{formation.durationBadge}</Badge>
          <Badge variant="inverse">{formation.statusLabel}</Badge>
        </div>
      </PageHeader>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="min-w-0">
          <Tabs items={tabs} ariaLabel={`Informations sur la formation ${formation.shortTitle}`} />

          <div className="mt-9 flex flex-col gap-4 rounded-2xl border border-brand-line bg-slate-50 p-5 sm:flex-row sm:items-center">
            <div className="flex-1">
              <p className="text-sm font-bold text-ink">Prêt à changer de trajectoire ?</p>
              <p className="mt-1 text-sm leading-6 text-brand-muted">
                Les places sont limitées. Échangez avec l’équipe pour valider votre projet et votre
                financement.
              </p>
            </div>
            <ButtonLink to="/contact" size="sm" className="sm:shrink-0">
              Nous contacter
              <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          </div>

          <div className="mt-8">
            <Link
              to="/formations"
              className="inline-flex items-center gap-2 rounded text-sm font-semibold text-sky-700 transition hover:text-sky-900"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Toutes les formations
            </Link>
          </div>
        </div>

        <aside className="lg:sticky lg:top-28">
          <Card className="flex flex-col gap-5 p-5">
            <h2 className="text-base font-bold text-ink">Informations clés</h2>

            <dl className="flex flex-col gap-4">
              {keyInfo.map((info) => {
                const Icon = info.icon

                return (
                  <div key={info.label} className="flex gap-3">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <dt className="text-[11px] font-bold tracking-wide text-slate-400 uppercase">
                        {info.label}
                      </dt>
                      <dd className="text-sm leading-5 font-medium text-ink">{info.value}</dd>
                    </div>
                  </div>
                )
              })}
            </dl>

            <div className="flex flex-col gap-2 border-t border-brand-line pt-4">
              {isSoon ? (
                <ButtonLink to="/contact" fullWidth>
                  Être informé
                  <ArrowRight className="size-4" aria-hidden="true" />
                </ButtonLink>
              ) : (
                <ButtonLink href={env.candidatureUrl} fullWidth>
                  Candidater
                  <ArrowRight className="size-4" aria-hidden="true" />
                </ButtonLink>
              )}
              <ButtonLink to="/contact" variant="secondary" fullWidth>
                Poser une question
              </ButtonLink>
            </div>

            <p className="rounded-xl bg-slate-50 p-3 text-[11px] leading-5 text-brand-muted">
              Formation éligible CPF, OPCO et France Travail. Un conseiller vous aide à construire
              votre dossier de financement.
            </p>
          </Card>
        </aside>
      </div>
    </Container>
  )
}
