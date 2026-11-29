import Header from '@/components/shadcn-studio/blocks/hero-section-22/header'
import HeroSection from '@/components/shadcn-studio/blocks/hero-section-22/hero-section-22'
import type { NavigationSection } from '@/components/shadcn-studio/blocks/menu-navigation'

const navigationData: NavigationSection[] = [
  {
    title: 'Home',
    href: '#'
  },
  {
    title: 'About Us',
    href: '#'
  },
  {
    title: 'Doctors',
    href: '#'
  },
  {
    title: 'Departments',
    href: '#'
  }
]

const HeroSectionPage = () => {
  return (
    <>
      {/* Header Section */}
      <Header navigationData={navigationData} />

      {/* Main Content */}
      <main className='flex flex-col'>
        <HeroSection />
      </main>
    </>
  )
}

export default HeroSectionPage
