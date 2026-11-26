import { useRevealOnScroll } from '../../hooks/useScrollEffects'
import './landing.css'
import { AnnouncementBar, LandingNavbar } from './sections/LandingNavbar'
import { Hero } from './sections/Hero'
import { UseCasesSection } from './sections/UseCasesSection'
import { FeaturesSection, StatsBand } from './sections/FeaturesSection'
import { ProductShowcase } from './sections/ProductShowcase'
import { HowItWorks } from './sections/HowItWorks'
import { PricingSection } from './sections/PricingSection'
import { StorySection } from './sections/StorySection'
import { TestimonialsSection } from './sections/TestimonialsSection'
import { FaqSection } from './sections/FaqSection'
import { ContactSection } from './sections/ContactSection'
import { BackToTop, CtaSection, LandingFooter } from './sections/CtaAndFooter'

export default function LandingPage() {
  useRevealOnScroll('.lp')

  return (
    <div className="lp">
      <a className="skip-link" href="#main">Skip to content</a>
      <AnnouncementBar />
      <LandingNavbar />
      <main id="main">
        <Hero />
        <UseCasesSection />
        <FeaturesSection />
        <StatsBand />
        <ProductShowcase />
        <HowItWorks />
        <PricingSection />
        <StorySection />
        <TestimonialsSection />
        <FaqSection />
        <ContactSection />
        <CtaSection />
      </main>
      <LandingFooter />
      <BackToTop />
    </div>
  )
}
