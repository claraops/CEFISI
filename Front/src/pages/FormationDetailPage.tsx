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
import { getFormation, type Formation } from '@/data/formations'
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
  const formation = getFormation(slug)

  usePageMeta({
    title: formation ? formation.shortTitle : 'Formation introuvable',
    description: formation?.tagline,
  })

  if (!formation) {
    return <NotFoundPage />
  }

  return <FormationDetailContent formation={formation} />
}

function FormationDetailContent({ formation }: { formation: Formation }) {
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
        <div className="flex flex-col gap-8">
          <section className="flex flex-col gap-3">
            <h2 className="text-[22px] leading-[30px] font-semibold text-base-content">
              Le métier
            </h2>
            <p className="text-base leading-6 text-muted">{formation.description}</p>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-[22px] leading-[30px] font-semibold text-base-content">
              Objectifs de la formation
            </h2>
            <ul className="grid gap-2 sm:grid-cols-2">
              {formation.objectives.map((objective) => (
                <li key={objective} className="flex gap-2 text-sm leading-5 text-muted">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>{objective}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            <Card className="flex flex-col gap-3 p-5">
              <h3 className="text-base leading-6 font-semibold text-base-content">
                Public et prérequis
              </h3>
              <ul className="flex flex-col gap-2 text-sm leading-5 text-muted">
                {formation.targetAudience.map((audience) => (
                  <li key={audience} className="flex gap-2">
                    <span
                      className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                      aria-hidden="true"
                    />
                    <span>{audience}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="flex flex-col gap-3 p-5">
              <h3 className="text-base leading-6 font-semibold text-base-content">
                Prérequis d’admission
              </h3>
              <ul className="flex flex-col gap-2 text-sm leading-5 text-muted">
                {formation.prerequisites.map((prerequisite) => (
                  <li key={prerequisite} className="flex gap-2">
                    <span
                      className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                      aria-hidden="true"
                    />
                    <span>{prerequisite}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-[22px] leading-[30px] font-semibold text-base-content">
              Débouchés
            </h2>
            <ul className="flex flex-wrap gap-2">
              {formation.outcomes.map((outcome) => (
                <li key={outcome}>
                  <Badge variant="muted">{outcome}</Badge>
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
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <h2 className="text-[22px] leading-[30px] font-semibold text-base-content">
              Programme et blocs de compétences
            </h2>
            <p className="text-sm leading-5 text-muted">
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
                className="group rounded-[8px] border border-line bg-base-100"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center gap-3">
                    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                      {index + 1}
                    </span>
                    <span className="text-sm leading-5 font-medium text-base-content">
                      {block.title}
                    </span>
                  </span>
                  <ChevronDown
                    className="size-4 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <div className="border-t border-line px-4 py-4 text-sm leading-5 text-muted sm:pl-[3.75rem]">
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
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <h2 className="text-[22px] leading-[30px] font-semibold text-base-content">
              Modalités d’évaluation
            </h2>
            <p className="text-sm leading-5 text-muted">
              Les compétences sont évaluées tout au long du parcours, puis validées lors de la
              certification finale.
            </p>
          </div>

          <ul className="flex flex-col gap-2">
            {formation.evaluation.map((item) => (
              <li key={item} className="flex gap-2 text-sm leading-5 text-muted">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <Card className="flex gap-3 bg-base-200 p-5">
            <Sparkles className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <h3 className="text-base leading-6 font-semibold text-base-content">Certification</h3>
              <p className="text-sm leading-5 text-muted">{formation.certification}</p>
            </div>
          </Card>
        </div>
      ),
    },
    {
      id: 'financement',
      label: 'Financement',
      content: (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <h2 className="text-[22px] leading-[30px] font-semibold text-base-content">
              Financer sa formation
            </h2>
            <p className="text-sm leading-5 text-muted">
              Plusieurs dispositifs peuvent prendre en charge tout ou partie du coût de la
              formation. Notre équipe vous accompagne dans le montage de votre dossier.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="flex flex-col gap-2 p-5">
              <Euro className="size-5 text-primary" aria-hidden="true" />
              <h3 className="text-base leading-6 font-semibold text-base-content">
                Coût de la formation
              </h3>
              <p className="text-sm leading-5 text-muted">{formation.price}</p>
            </Card>
            <Card className="flex flex-col gap-2 p-5">
              <Wallet className="size-5 text-primary" aria-hidden="true" />
              <h3 className="text-base leading-6 font-semibold text-base-content">
                Prises en charge possibles
              </h3>
              <p className="text-sm leading-5 text-muted">{formation.funding}</p>
            </Card>
          </div>

          <ul className="flex flex-col gap-2">
            {formation.funding.split(', ').map((option) => (
              <li key={option} className="flex gap-2 text-sm leading-5 text-muted">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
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
    <Container className="flex flex-col gap-8 py-8 md:gap-10 md:py-12">
      <PageHeader
        breadcrumbs={[{ label: 'Formations', to: '/formations' }, { label: formation.shortTitle }]}
        title={formation.title}
        description={formation.tagline}
      >
        <div className="flex flex-wrap gap-2">
          <Badge variant="solid">{formation.levelBadge}</Badge>
          <Badge variant="outline">{formation.durationBadge}</Badge>
          <Badge variant={isSoon ? 'outline' : 'muted'}>{formation.statusLabel}</Badge>
        </div>
      </PageHeader>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="min-w-0">
          <Tabs items={tabs} ariaLabel={`Informations sur la formation ${formation.shortTitle}`} />

          <div className="mt-8">
            <Link
              to="/formations"
              className="inline-flex items-center gap-2 rounded-[2px] text-sm font-medium text-primary transition hover:underline"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Toutes les formations
            </Link>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24">
          <Card className="flex flex-col gap-5 p-5">
            <h2 className="text-base leading-6 font-semibold text-base-content">
              Informations clés
            </h2>

            <dl className="flex flex-col gap-4">
              {keyInfo.map((info) => {
                const Icon = info.icon

                return (
                  <div key={info.label} className="flex gap-3">
                    <Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <dt className="text-xs leading-4 text-muted">{info.label}</dt>
                      <dd className="text-sm leading-5 text-base-content">{info.value}</dd>
                    </div>
                  </div>
                )
              })}
            </dl>

            <div className="flex flex-col gap-2 border-t border-line pt-4">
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
          </Card>
        </aside>
      </div>
    </Container>
  )
}
