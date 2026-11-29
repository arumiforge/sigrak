import Header from '@/components/shadcn-studio/blocks/hero-section-45/header'
import HeroSection from '@/components/shadcn-studio/blocks/hero-section-45/hero-section-45'

const navigationData = [
  { title: 'Home', href: '#' },
  {
    title: 'Tour Packages',
    items: [
      { title: 'Packages', href: '#' },
      { title: 'Special Offers', href: '#' }
    ]
  },
  {
    title: 'Destinations',
    items: [
      { title: 'Egypt', href: '#' },
      { title: 'Jordan', href: '#' },
      { title: 'Mexico', href: '#' }
    ]
  },
  { title: 'About Us', href: '#' }
]

const HeroSectionPage = () => {
  return (
    <div>
      <Header navigationData={navigationData} />
      <HeroSection />
    </div>
  )
}

export default HeroSectionPage
