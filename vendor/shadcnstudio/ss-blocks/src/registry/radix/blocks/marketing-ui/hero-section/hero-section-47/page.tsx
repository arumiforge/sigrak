import Header from '@/components/shadcn-studio/blocks/hero-section-47/header'
import HeroSection from '@/components/shadcn-studio/blocks/hero-section-47/hero-section-47'

const navLinks = [
  { label: 'Courses', href: '#' },
  { label: 'Topics', href: '#' },
  { label: 'For schools', href: '#' },
  { label: 'Pricing', href: '#' }
]

const HeroSectionPage = () => {
  return (
    <div className='bg-background text-foreground relative isolate flex min-h-dvh flex-col overflow-clip font-["Rethink_Sans","Axm_Sans_Fallback",ui-sans-serif,system-ui,sans-serif] antialiased [--axm-grey:#5b6472] [--background:#ffffff] [--border:rgb(17_20_24/0.08)] [--card:#ffffff] [--chart-1:#e8590c] [--chart-2:#2563eb] [--chart-3:#c2255c] [--foreground:#111418] [--muted-foreground:#4a5260] [--primary-foreground:#ffffff] [--primary:#1d4ed8] [--ring:#1d4ed8] lg:min-h-[max(100dvh,680px)] dark:[--axm-grey:#8b94a3] dark:[--background:#0d0f12] dark:[--border:rgb(255_255_255/0.1)] dark:[--card:#0d0f12] dark:[--chart-1:#ff8a3d] dark:[--chart-2:#5b9bff] dark:[--chart-3:#f0609a] dark:[--foreground:#eef1f5] dark:[--muted-foreground:#a1a9b6] dark:[--primary:#4f7cff] dark:[--ring:#4f7cff]'>
      <div
        aria-hidden
        className='pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_46%_at_50%_20%,color-mix(in_srgb,var(--primary)_6%,transparent),transparent_72%)]'
      />
      <Header brand='Axiom' navLinks={navLinks} signIn={{ label: 'Sign in', href: '#' }} />
      <HeroSection
        headline='See the maths move.'
        accent='move.'
        subtext='Drag any letter in a formula and the graph redraws itself as you move it. Waves, throws, pendulums and money, understood instead of memorised.'
        primaryCta={{ label: 'Start learning free', href: '#' }}
        secondaryCta={{ label: 'Explore topics', href: '#' }}
      />
    </div>
  )
}

export default HeroSectionPage
