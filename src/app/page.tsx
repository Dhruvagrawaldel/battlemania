import { GamingHero } from '@/components/gaming-hero'
import { WhyChoose } from '@/components/why-choose'
import { HowItWorks } from '@/components/how-it-works'
import { Testimonials } from '@/components/testimonials'
import { VideoSection } from '@/components/video-section'

export const revalidate = 0

export default async function Home() {
  return (
    <div className="bg-[#0d0d0d] min-h-screen">
      <GamingHero />
      <VideoSection />
      <WhyChoose />
      <HowItWorks />
      <Testimonials />
    </div>
  )
}
