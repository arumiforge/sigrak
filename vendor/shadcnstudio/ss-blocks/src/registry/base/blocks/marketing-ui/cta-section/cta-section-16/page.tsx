import CTA from '@/components/shadcn-studio/blocks/cta-section-16/cta-section-16'

export type CTAData = {
  image: string
  title: string
}

const ctaData: CTAData[] = [
  {
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/course-section/course-1.png',
    title: 'Product Strategy & Business Scaling for Startups'
  },
  {
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/course-section/course-2.png',
    title: 'Product Strategy & Business Scaling'
  },
  {
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/course-section/course-3.png',
    title: 'UI/UX Design: From Wireframe to Prototype'
  },
  {
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/course-section/course-4.png',
    title: 'Performance Marketing & Growth Strategy'
  },
  {
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/course-section/course-5.png',
    title: 'Advanced AI Applications & Intelligent Workflows'
  },
  {
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/course-section/course-6.png',
    title: 'Data Analytics & Visualization Mastery'
  }
]

const CTASection = () => {
  return <CTA ctaData={ctaData} />
}

export default CTASection
