import HeroSection from '@/components/shadcn-studio/blocks/hero-section-43/hero-section-43'
import Header from '@/components/shadcn-studio/blocks/hero-section-43/header'

const avatars = [
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/hero-section-iamges/avatar-1.png',
    name: 'Howard Lloyd',
    fallback: 'HL'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/hero-section-iamges/avatar-2.png',
    name: 'Jenny Wilson',
    fallback: 'JW'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/hero-section-iamges/avatar-3.png',
    name: 'Hallie Richards',
    fallback: 'HR'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/hero-section-iamges/avatar-4.png',
    name: 'Olivia Sparks',
    fallback: 'OS'
  }
]

const carouselData = [
  {
    avatar:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/hero-section-iamges/avatar-1.png',
    name: 'Jenny Wilson',
    quote: 'My skin felt smoother, fresher, and deeply hydrated.'
  },
  {
    avatar:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/hero-section-iamges/avatar-2.png',
    name: 'Hallie Richards',
    quote: 'The consultation was so easy to book and the results speak for themselves.'
  },
  {
    avatar:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/hero-section-iamges/avatar-3.png',
    name: 'Olivia Sparks',
    quote: 'I finally found a treatment that actually works for my skin type.'
  },
  {
    avatar:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/hero-section-iamges/avatar-4.png',
    name: 'Howard Lloyd',
    quote: 'Professional, gentle, and the glow lasted for weeks.'
  }
]

const navigationData = [
  {
    title: 'Home',
    href: '#'
  },
  {
    title: 'Services',
    contentClassName: 'w-50 text-muted-foreground',
    items: [
      {
        title: 'Acne Treatment',
        href: '#'
      },
      {
        title: 'Pigmentation Therapy',
        href: '#'
      },
      {
        title: 'Skin Glow Therapy',
        href: '#'
      },
      {
        title: 'Anti-Aging Care',
        href: '#'
      },
      {
        title: 'Laser Skin Treatment',
        href: '#'
      },
      {
        title: 'Hydration Facial',
        href: '#'
      }
    ]
  },
  {
    title: 'About',
    href: '#'
  },
  {
    title: 'Insights',
    href: '#'
  }
]

const HeroSectionPage = () => {
  return (
    <div>
      <div className=''>
        {/* Header Section */}
        <Header navigationData={navigationData} />

        {/* Main Content */}
        <main className=''>
          <HeroSection avatars={avatars} carouselData={carouselData} />
        </main>
      </div>
    </div>
  )
}

export default HeroSectionPage
