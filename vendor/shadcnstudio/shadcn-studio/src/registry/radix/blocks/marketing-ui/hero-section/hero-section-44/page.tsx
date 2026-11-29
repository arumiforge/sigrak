import HeroSection from '@/registry/radix/components/blocks/hero-section-44/hero-section-44'

const brandLogos = Array.from({ length: 20 }, (_, index) => {
  const position = String(index + 1).padStart(2, '0')

  return {
    image: `https://cdn.shadcnstudio.com/ss-assets/template/landing-page/zolt/logo-${position}.png`,
    name: `Tech stack logo ${position}`
  }
})

const HeroSectionPage = () => {
  return <HeroSection brandLogos={brandLogos} />
}

export default HeroSectionPage
