import HeroSection from '@/components/shadcn-studio/blocks/hero-section-49/hero-section-49'

const navLinks = [
  { label: 'Platform', href: '#platform' },
  { label: 'Agents', href: '#agents' },
  { label: 'Solutions', href: '#solutions' },
  { label: 'Resources', href: '#resources' }
]

const stats = [
  { value: '6', label: 'AI models' },
  { value: '1', label: 'Shared context' },
  { value: '0', label: 'Copy-paste' }
]

const HeroSectionPage = () => {
  return (
    <div className='[--background:#f3efe7] [--border:rgb(22_19_15/0.12)] [--card-foreground:#16130f] [--card:#fffcf6] [--foreground:#16130f] [--muted-foreground:#6b655b] [--primary-foreground:#ffffff] [--primary:#e8492b] [--ring:#e8492b] [--sf-accent-hi:#f05a3a] [--sf-accent-lo:#c7341a] [--sf-accent-pale:#fbd5c9] [--sf-accent-soft:#ff8a6c]'>
      <HeroSection
        brandHref='#'
        navLinks={navLinks}
        navCta={{ label: 'Get Started', href: '#get-started' }}
        headlineLines={['Six brilliant minds.', 'One smarter workflow.']}
        accentWord='smarter'
        description='Sixfold gives ChatGPT, Claude, Gemini, Copilot, Perplexity and Mistral one shared context, so each picks up exactly where the last one left off.'
        primaryCta={{ label: 'Explore Agents', href: '#agents' }}
        stats={stats}
      />
    </div>
  )
}

export default HeroSectionPage
