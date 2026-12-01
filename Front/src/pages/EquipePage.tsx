import { teamCommitments, teamIntro } from '@/data/equipe'
import { usePublicTeam } from '@/lib/content'
import { usePageMeta } from '@/lib/usePageMeta'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'

export function EquipePage() {
  usePageMeta({
    title: 'Notre équipe',
    description:
      'L’équipe pédagogique du CEFISI : des enseignants et professionnels du numérique engagés auprès de chaque promotion.',
  })

  const team = usePublicTeam()

  return (
    <div className="flex flex-col gap-12 pb-14">
      <PageHeader
        title="L’équipe pédagogique"
        description={teamIntro}
        breadcrumbs={[{ label: 'Équipe' }]}
        actions={<ButtonLink to="/contact">Échanger avec nous</ButtonLink>}
      >
        <p className="text-sm text-brand-muted">
          {team.length} intervenants, issus de l’entreprise et de l’enseignement supérieur.
        </p>
      </PageHeader>

      <Container className="flex flex-col gap-8">
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {team.map((member) => (
            <article key={member.id}>
              <img
                src={member.photo}
                alt={`${member.name}, ${member.role}`}
                className="aspect-[4/5] w-full border border-brand-line bg-white object-cover object-top"
                loading="lazy"
              />
              <h2 className="mt-4 text-lg font-bold text-ink">{member.name}</h2>
              <p className="mt-0.5 text-sm text-brand-muted">{member.role}</p>
              <p className="mt-3 text-sm font-medium text-ink">{member.focus}</p>
              <p className="mt-1 text-sm leading-6 text-brand-muted">{member.bio}</p>
              <p className="mt-2 text-xs text-brand-muted">{member.expertise.join(', ')}</p>
            </article>
          ))}
        </div>
      </Container>

      <Container>
        <section className="grid gap-8 border border-brand-line bg-brand-surface p-6 md:p-8 lg:grid-cols-[1fr_1fr]">
          <div className="flex flex-col gap-3">
            <h2 className="text-xl font-bold text-ink">Notre engagement</h2>
            <p className="text-sm leading-6 text-brand-muted">
              « Nous accordons la même importance à l’humain et au professionnalisme. C’est ce qui
              fait la différence dans un parcours de reconversion. »
            </p>
            <p className="text-sm text-brand-muted">L’équipe CEFISI</p>
          </div>

          <ul className="flex flex-col gap-2 border-t border-brand-line pt-5 text-sm leading-6 text-brand-muted lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            {teamCommitments.map((commitment) => (
              <li key={commitment}>{commitment}</li>
            ))}
          </ul>
        </section>
      </Container>

      <Container>
        <section className="flex flex-col items-start gap-4 border-t border-brand-line pt-8 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-bold text-ink">Une question avant de vous lancer ?</h2>
            <p className="mt-1 text-sm leading-6 text-brand-muted">
              L’équipe répond aux questions sur les parcours, les prérequis et les financements.
            </p>
          </div>
          <ButtonLink to="/contact">Contacter l’équipe</ButtonLink>
        </section>
      </Container>
    </div>
  )
}
