import AboutUs from '@/components/shadcn-studio/blocks/about-us-page-28/about-us-page-28'

const aboutImages = [
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/about-us-images/about-1.png',
    alt: 'PureSkin treatment room with a facial bed and skincare products'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/about-us-images/about-2.png',
    alt: 'PureSkin dermatology team standing together in the clinic'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/about-us-images/about-3.png',
    alt: 'PureSkin clinic reception desk'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/about-us-images/about-4.png',
    alt: 'PureSkin clinic reception desk'
  }
]

const AboutUsPage = () => {
  return <AboutUs images={aboutImages} />
}

export default AboutUsPage
