// Component Imports
import CTA from '@/components/shadcn-studio/blocks/cta-section-17/cta-section-17'

export type AvatarProps = {
  src: string
  fallback: string
  name: string
  duration: number
  className?: string
  sizeClass: string
}

export const coursesAvatarMotionData = [
  // Left Avatars
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-1.png',
    fallback: 'JW',
    name: 'Jenny Wilson',
    duration: 0.8,
    className: 'absolute top-10 left-50 xl:top-15 xl:left-50',
    sizeClass: 'size-14 xl:size-16'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-2.png',
    fallback: 'OS',
    name: 'Olivia Sparks',
    duration: 0.5,
    className: 'absolute top-50 left-8',
    sizeClass: 'size-18.5 xl:size-20.5'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-3.png',
    fallback: 'EM',
    name: 'Emma Martinez',
    duration: 1,
    className: 'absolute top-75 left-50 xl:top-70 xl:left-50',
    sizeClass: 'size-14 xl:size-16'
  },

  // Right Avatars
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-4.png',
    fallback: 'SC',
    name: 'Sarah Chen',
    duration: 0.8,
    className: 'absolute top-10 right-50 xl:top-15 xl:right-50',
    sizeClass: 'size-14 xl:size-16'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-5.png',
    fallback: 'MT',
    name: 'Michael Thompson',
    duration: 1,
    className: 'absolute top-35 right-8',
    sizeClass: 'size-18.5 xl:size-20.5'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-6.png',
    fallback: 'AD',
    name: 'Alex Davis',
    duration: 0.5,
    className: 'absolute top-75 right-50 xl:top-70 xl:right-50',
    sizeClass: 'size-14 xl:size-16'
  }
]

const CTASection = () => {
  return <CTA ctaData={coursesAvatarMotionData} />
}

export default CTASection
