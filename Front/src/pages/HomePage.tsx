import { FundingSection } from '@/components/home/FundingSection'
import { Hero } from '@/components/home/Hero'
import { InfoMeetingSection } from '@/components/home/InfoMeetingSection'
import { ModulesSection } from '@/components/home/ModulesSection'
import { PartnersSection } from '@/components/home/PartnersSection'
import { SessionsSection } from '@/components/home/SessionsSection'
import { StatsSection } from '@/components/home/StatsSection'
import { Container } from '@/components/ui/Container'
import { usePageMeta } from '@/lib/usePageMeta'

export function HomePage() {
  usePageMeta({
    title: "CEFISI — CFA en informatique d'entreprise",
    description:
      "CEFISI, CFA aux formations courtes et modulaires en informatique d'entreprise à Créteil : reconversion, alternance, MOA, No Code, Blockchain et financement CPF.",
  })

  return (
    <Container className="flex flex-col gap-8 py-8 md:gap-12 md:py-12 lg:gap-16 lg:py-16">
      <Hero />
      <SessionsSection />
      <StatsSection />
      <FundingSection />
      <ModulesSection />
      <InfoMeetingSection />
      <PartnersSection />
    </Container>
  )
}
