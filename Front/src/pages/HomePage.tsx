import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { FundingSection } from '@/components/home/FundingSection'
import { Hero } from '@/components/home/Hero'
import { InfoMeetingSection } from '@/components/home/InfoMeetingSection'
import { ModulesSection } from '@/components/home/ModulesSection'
import { PartnersSection } from '@/components/home/PartnersSection'
import { SessionsSection } from '@/components/home/SessionsSection'
import { StatsSection } from '@/components/home/StatsSection'
import { Container } from '@/components/ui/Container'

export function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-base-100">
      <Header />
      <main id="contenu" tabIndex={-1} className="flex-1">
        <Container className="flex flex-col gap-8 py-8 md:gap-12 md:py-12 lg:gap-16 lg:py-16">
          <Hero />
          <SessionsSection />
          <StatsSection />
          <FundingSection />
          <ModulesSection />
          <InfoMeetingSection />
          <PartnersSection />
        </Container>
      </main>
      <Footer />
    </div>
  )
}
