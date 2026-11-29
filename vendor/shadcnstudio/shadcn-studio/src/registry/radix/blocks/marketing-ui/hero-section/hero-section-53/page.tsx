import Header from '@/registry/radix/components/blocks/hero-section-53/header'
import HeroSection from '@/registry/radix/components/blocks/hero-section-53/hero-section-53'

const HeroSectionPage = () => {
  return (
    <div
      data-np-root
      className='bg-background text-foreground min-h-dvh w-full font-[family-name:"Albert_Sans",ui-sans-serif,system-ui,sans-serif] antialiased [color-scheme:dark] [--background:#0b0a09] [--border:rgba(255,255,255,0.18)] [--card:#1c1a17] [--foreground:#ffffff] [--muted-foreground:rgba(255,255,255,0.68)] [--np-flat:#121110] [--np-nav:88px] [--np-panel:#141210] [--np-tint:#ffb45c] [text-rendering:auto] [transition:--np-tint_0.9s_ease] selection:bg-(--np-tint) selection:text-[#0b0a09] motion-reduce:transition-none'
    >
      <Header />
      <HeroSection />
    </div>
  )
}

export default HeroSectionPage
