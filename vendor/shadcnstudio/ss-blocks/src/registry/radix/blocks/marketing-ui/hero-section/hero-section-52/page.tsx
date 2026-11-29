import Header from '@/components/shadcn-studio/blocks/hero-section-52/header'
import HeroSection from '@/components/shadcn-studio/blocks/hero-section-52/hero-section-52'

const HeroSectionPage = () => {
  return (
    <div
      data-gr-root
      className='bg-background text-foreground selection:bg-primary selection:text-foreground min-h-dvh w-full font-[family-name:"Inter",ui-sans-serif,system-ui,sans-serif] antialiased [color-scheme:light] [--background:#f4f0e8] [--border:rgba(20,22,27,0.08)] [--card:#ffffff] [--foreground:#14161b] [--gr-map-block:#ece6da] [--gr-map-park:#d7e4c4] [--gr-map-water:#c3d9e4] [--gr-max:1280px] [--gr-nav:68px] [--gr-panel:#f8f5ee] [--gr-paper-block:#efe8dc] [--gr-paper-park:#e1e6d3] [--gr-paper-water:#dce5e9] [--gr-phone:min(258px,calc(100vw_-_96px))] [--gr-soft:#fdefc8] [--muted-foreground:#6b6f77] [--primary-foreground:#14161b] [--primary:#f6b51e] [text-rendering:auto] min-[1800px]:[--gr-phone:clamp(236px,calc((100dvh_-_var(--gr-nav)_-_110px)*0.47),340px)]! md:[--gr-phone:clamp(236px,calc((100dvh_-_var(--gr-nav)_-_140px)*0.47),268px)] lg:[--gr-phone:clamp(236px,calc((100dvh_-_var(--gr-nav)_-_110px)*0.47),300px)]'
    >
      <Header />
      <HeroSection />
    </div>
  )
}

export default HeroSectionPage
