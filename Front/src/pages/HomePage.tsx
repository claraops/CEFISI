import { ApproachPreviewSection } from '@/components/home/ApproachPreviewSection'
import { FundingSection } from '@/components/home/FundingSection'
import { Hero } from '@/components/home/Hero'
import { InfoMeetingSection } from '@/components/home/InfoMeetingSection'
import { ModulesSection } from '@/components/home/ModulesSection'
import { PartnersSection } from '@/components/home/PartnersSection'
import { SessionsSection } from '@/components/home/SessionsSection'
import { StatsSection } from '@/components/home/StatsSection'
import { TeamPreviewSection } from '@/components/home/TeamPreviewSection'
import { usePageMeta } from '@/lib/usePageMeta'

export function HomePage() {
  usePageMeta({
    title: "CEFISI — CFA en informatique d'entreprise",
    description:
      "CEFISI, CFA aux formations courtes et modulaires en informatique d'entreprise à Créteil : reconversion, alternance, MOA, No Code, Blockchain et financement CPF.",
  })

  return (
    <>
      <Hero />
      <PartnersSection />
      <SessionsSection />
      <ApproachPreviewSection />
      <StatsSection />
      <TeamPreviewSection />
      <FundingSection />
      <ModulesSection />
      <InfoMeetingSection />
    </>
  )
}
