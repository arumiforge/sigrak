import Features from '@/components/shadcn-studio/blocks/features-section-33/features-section-33'

const items = [
  {
    title: 'UI/UX Design',
    description: 'We begin by researching user behavior, business goals to define a clear experience strategy.'
  },
  {
    title: 'Logo Design',
    description:
      "Our logo design process begins with a deep dive into your brand's essence, values, and target demographic. We brainstorm creative concepts that capture your unique identity and ensure you dominate your competition."
  },
  {
    title: 'Web Development',
    description:
      'We design websites that balance creativity with strategy, blending visual impact with purposeful structure. Each layout is custom-built to align seamlessly with your brand, business objectives, and user experience goals.'
  },
  {
    title: 'Testing',
    description: 'Before launch, we thoroughly test your website across browsers and devices.'
  }
]

const FeaturesPage = () => {
  return <Features items={items} />
}

export default FeaturesPage
