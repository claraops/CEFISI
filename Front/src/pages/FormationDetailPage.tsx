import { ChevronDown } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { env } from '@/config/env'
import { getFaqItems } from '@/data/faq'
import { availabilityLabel, modeLabel, useTraining, type CatalogFormation } from '@/lib/trainings'
import { formatDate } from '@/lib/format'
import { usePageMeta } from '@/lib/usePageMeta'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { Tabs, type TabItem } from '@/components/ui/Tabs'
import { FaqAccordion } from '@/components/site/FaqAccordion'
import { NotFoundPage } from '@/pages/NotFoundPage'

export function FormationDetailPage() {
  const { slug } = useParams()
  const state = useTraining(slug)
  const formation = state.data

  usePageMeta({
    title: formation ? formation.shortTitle : 'Formation',
    description: formation?.tagline,
  })

  if (state.status === 'loading') {
    return (
      <Container className="py-16" >
        <div aria-busy="true" aria-label="Chargement de la formation" className="flex flex-col gap-4">
          <div className="h-10 w-2/3 animate-pulse rounded bg-slate-100" />
          <div className="h-64 animate-pulse rounded bg-slate-100" />
        </div>
      </Container>
    )
  }

  if (state.status === 'error') {
    return (
      <Container className="py-16">
        <div role="alert" className="rounded-md border border-brand-line bg-white px-6 py-10 text-center shadow-card">
          <p className="text-sm text-ink">Impossible de charger cette formation pour le moment.</p>
          <button type="button" onClick={state.retry} className="mt-4 text-sm font-semibold text-primary">
            Réessayer
          </button>
        </div>
      </Container>
    )
  }

  if (!formation) {
    return <NotFoundPage />
  }

  return <FormationDetailContent formation={formation} />
}

type FormationDetailContentProps = {
  formation: CatalogFormation
}

function FormationDetailContent({ formation }: FormationDetailContentProps) {
  const isSoon = formation.status === 'soon'
  const sessions = formation.sessions

  const keyInfo = [
    { label: 'Durée', value: formation.duration },
    { label: 'Niveau', value: formation.level },
    { label: 'Prochaine session', value: formation.nextSession },
    { label: 'Coût', value: formation.price },
    { label: 'Financement', value: formation.funding },
  ]

  const facts = [
    { label: 'Niveau', value: formation.levelBadge },
    { label: 'Durée', value: formation.durationBadge },
    { label: 'Prochaine rentrée', value: formation.nextSession },
    { label: 'Statut', value: formation.statusLabel },
  ]

  const tabs: TabItem[] = [
    {
      id: 'presentation',
      label: 'Présentation',
      content: (
        <div className="flex flex-col gap-10">
          <section className="flex flex-col gap-3">
            <h2 className="text-2xl font-bold text-ink">Le métier</h2>
            <p className="text-base leading-7 text-brand-muted">{formation.description}</p>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold text-ink">Objectifs de la formation</h2>
            <ol className="grid gap-3 sm:grid-cols-2">
              {formation.objectives.map((objective, index) => (
                <li
                  key={objective}
                  className="flex gap-3 rounded-md bg-brand-surface p-4 text-sm leading-6 text-brand-muted"
                >
                  <span className="flex size-6 shrink-0 items-center justify-center rounded bg-ink text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  <span>{objective}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="grid gap-5 md:grid-cols-2">
            <div className="rounded-md border border-brand-line bg-white p-5 shadow-soft">
              <h3 className="text-base font-bold text-ink">Public et prérequis</h3>
              <ul className="mt-3 flex flex-col gap-2.5 text-sm leading-6 text-brand-muted">
                {formation.targetAudience.map((audience) => (
                  <li key={audience} className="flex gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 size-1.5 shrink-0 rounded-sm bg-primary"
                    />
                    <span>{audience}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-md border border-brand-line bg-white p-5 shadow-soft">
              <h3 className="text-base font-bold text-ink">Prérequis d’admission</h3>
              <ul className="mt-3 flex flex-col gap-2.5 text-sm leading-6 text-brand-muted">
                {formation.prerequisites.map((prerequisite) => (
                  <li key={prerequisite} className="flex gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 size-1.5 shrink-0 rounded-sm bg-primary"
                    />
                    <span>{prerequisite}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-2xl font-bold text-ink">Débouchés</h2>
            <div className="flex flex-wrap gap-2">
              {formation.outcomes.map((outcome) => (
                <span
                  key={outcome}
                  className="rounded bg-brand-surface px-3 py-1.5 text-sm font-medium text-ink"
                >
                  {outcome}
                </span>
              ))}
            </div>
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
            <h2 className="text-2xl font-bold text-ink">Programme et blocs de compétences</h2>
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
                className="group overflow-hidden rounded-md border border-brand-line bg-white shadow-soft"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 transition-colors hover:bg-brand-surface group-open:bg-brand-surface [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center gap-3 text-sm font-bold text-ink">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded bg-ink text-xs font-bold text-white">
                      {index + 1}
                    </span>
                    {block.title}
                  </span>
                  <ChevronDown
                    className="size-4 shrink-0 text-brand-muted transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <div className="border-t border-brand-line px-4 py-4 text-sm leading-6 text-brand-muted">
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
            <h2 className="text-2xl font-bold text-ink">Modalités d’évaluation</h2>
            <p className="text-sm leading-6 text-brand-muted">
              Les compétences sont évaluées tout au long du parcours, puis validées lors de la
              certification finale.
            </p>
          </div>

          <ul className="flex flex-col gap-3">
            {formation.evaluation.map((item) => (
              <li
                key={item}
                className="flex gap-3 rounded-md border border-brand-line bg-white p-4 text-sm leading-6 text-brand-muted shadow-soft"
              >
                <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-sm bg-primary" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="rounded-md bg-brand-surface p-5">
            <h3 className="text-base font-bold text-ink">Certification</h3>
            <p className="mt-1.5 text-sm leading-6 text-brand-muted">{formation.certification}</p>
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
            <h2 className="text-2xl font-bold text-ink">Financer sa formation</h2>
            <p className="text-sm leading-6 text-brand-muted">
              Plusieurs dispositifs peuvent prendre en charge tout ou partie du coût de la
              formation. L’équipe vous accompagne dans le montage de votre dossier.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-md border border-brand-line bg-white p-5 shadow-soft">
              <h3 className="text-base font-bold text-ink">Coût de la formation</h3>
              <p className="mt-1.5 text-sm leading-6 text-brand-muted">{formation.price}</p>
            </div>
            <div className="rounded-md border border-brand-line bg-white p-5 shadow-soft">
              <h3 className="text-base font-bold text-ink">Prises en charge possibles</h3>
              <p className="mt-1.5 text-sm leading-6 text-brand-muted">{formation.funding}</p>
            </div>
          </div>

          <ul className="flex flex-col gap-2.5">
            {formation.funding.split(', ').map((option) => (
              <li key={option} className="flex gap-2.5 text-sm leading-6 text-brand-muted">
                <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-sm bg-primary" />
                <span>{option}</span>
              </li>
            ))}
          </ul>

          <div>
            <ButtonLink to="/contact" variant="secondary">
              Étudier mon financement
            </ButtonLink>
          </div>
        </div>
      ),
    },
  ]

  return (
    <div className="flex flex-col pb-12">
      <PageHeader
        breadcrumbs={[{ label: 'Formations', to: '/formations' }, { label: formation.shortTitle }]}
        title={formation.title}
        description={formation.tagline}
        actions={
          <>
            {isSoon ? (
              <ButtonLink to="/contact" variant="light">
                Être informé
              </ButtonLink>
            ) : (
              <ButtonLink href={env.candidatureUrl} variant="light">
                Candidater
              </ButtonLink>
            )}
            <ButtonLink to="/contact" variant="inverse">
              Poser une question
            </ButtonLink>
            {formation.brochureUrl ? (
              <ButtonLink href={formation.brochureUrl} variant="inverse" target="_blank" rel="noopener noreferrer">
                Télécharger la plaquette
              </ButtonLink>
            ) : null}
          </>
        }
      >
        <p className="text-sm text-white/60">
          {formation.levelBadge}, {formation.durationBadge}, {formation.statusLabel}
        </p>
      </PageHeader>

      <div className="bg-white pb-12">
        <Container className="relative z-10 -mt-8">
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-brand-line bg-brand-line shadow-card sm:grid-cols-4">
            {facts.map((fact) => (
              <div key={fact.label} className="bg-white px-5 py-4">
                <dt className="text-xs text-brand-muted">{fact.label}</dt>
                <dd className="mt-1 text-sm font-semibold text-ink">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </Container>

        <Container className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <div className="min-w-0">
            <Tabs items={tabs} ariaLabel={`Informations sur la formation ${formation.shortTitle}`} />

            <div className="mt-10 flex flex-col gap-5 rounded-md bg-ink p-6 text-white shadow-lift sm:flex-row sm:items-center">
              <div className="flex-1">
                <p className="text-base font-bold text-white">Échanger avec l’équipe</p>
                <p className="mt-1.5 text-sm leading-6 text-white/70">
                  Les places sont limitées. Un entretien permet de valider votre projet et votre
                  financement avant l’inscription.
                </p>
              </div>
              <ButtonLink to="/contact" variant="light" size="sm" className="sm:shrink-0">
                Nous contacter
              </ButtonLink>
            </div>

            <section className="mt-12 flex flex-col gap-4">
              <div>
                <h2 className="text-2xl font-bold text-ink">Questions sur ce parcours</h2>
                <p className="mt-1.5 text-sm leading-6 text-brand-muted">
                  Prérequis, rythme, financement : les réponses aux questions les plus fréquentes
                  avant de candidater.
                </p>
              </div>
              <FaqAccordion
                items={getFaqItems(['prerequis', 'rythme', 'cpf', 'candidature'])}
                defaultOpenId="prerequis"
              />
            </section>

            <div className="mt-8">
              <Link
                to="/formations"
                className="text-sm font-semibold text-primary transition-colors hover:text-sky-deep"
              >
                Retour au catalogue
              </Link>
            </div>
          </div>

          <aside className="lg:sticky lg:top-28">
            <div className="flex flex-col gap-5 rounded-md border border-brand-line bg-white p-5 shadow-card">
              <h2 className="text-base font-bold text-ink">Informations clés</h2>

              <dl className="flex flex-col gap-3">
                {keyInfo.map((info) => (
                  <div
                    key={info.label}
                    className="border-b border-brand-line pb-3 last:border-b-0 last:pb-0"
                  >
                    <dt className="text-xs text-brand-muted">{info.label}</dt>
                    <dd className="mt-0.5 text-sm leading-5 font-medium text-ink">{info.value}</dd>
                  </div>
                ))}
              </dl>

              {sessions.length > 0 ? (
                <div className="border-t border-brand-line pt-4">
                  <h3 className="text-sm font-bold text-ink">Rentrées programmées</h3>
                  <ul className="mt-2 flex flex-col gap-3">
                    {sessions.map((session) => {
                      return (
                        <li
                          key={session.id}
                          className="rounded-md bg-brand-surface px-3 py-2.5"
                        >
                          <p className="text-sm font-semibold text-ink">
                            {formatDate(session.startDate)}
                          </p>
                          <p className="mt-0.5 text-xs text-brand-muted">
                            {modeLabel(session.mode)}, {availabilityLabel(session)}
                          </p>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              ) : null}

              <div className="flex flex-col gap-2 border-t border-brand-line pt-4">
                {isSoon ? (
                  <ButtonLink to="/contact" fullWidth>
                    Être informé
                  </ButtonLink>
                ) : (
                  <ButtonLink href={env.candidatureUrl} fullWidth>
                    Candidater
                  </ButtonLink>
                )}
                <ButtonLink to="/contact" variant="secondary" fullWidth>
                  Poser une question
                </ButtonLink>
              </div>

              <p className="text-xs leading-5 text-brand-muted">
                Formation éligible CPF, OPCO et France Travail. Un conseiller vous aide à construire
                votre dossier de financement.
              </p>
            </div>
          </aside>
        </Container>
      </div>
    </div>
  )
}
