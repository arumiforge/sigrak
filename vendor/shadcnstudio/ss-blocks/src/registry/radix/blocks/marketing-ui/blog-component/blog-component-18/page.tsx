import Blog from '@/components/shadcn-studio/blocks/blog-component-18/blog-component-18'

const services = [
  {
    id: 1,
    title: 'Acne Treatment',
    description: 'Expert care to manage breakouts, reduce inflammation, and support clearer, healthier-looking skin.',
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/service-section-images/service-1.png'
  },
  {
    id: 2,
    title: 'Pigmentation Care',
    description: 'Targeted solutions to treat dark spots and restore even skin tone.',
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/service-section-images/service-2.png'
  },
  {
    id: 3,
    title: 'Skin Glow Therapy',
    description: 'Glow-focused treatments to refresh dull skin and improve natural radiance.',
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/service-section-images/service-3.png'
  },
  {
    id: 4,
    title: 'Anti-Aging Care',
    description: 'Treatments to soften fine lines, improve firmness, and restore youthful skin.',
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/service-section-images/service-4.png'
  },
  {
    id: 5,
    title: 'Laser Skin Treatment',
    description: 'Advanced laser care to improve scars, pigmentation, texture, and skin clarity.',
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/service-section-images/service-5.png'
  },
  {
    id: 6,
    title: 'Hydration Facial',
    description: 'Deep hydration care to restore moisture and leave skin feeling fresh.',
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/service-section-images/service-6.png'
  }
]

const BlogPage = () => {
  return <Blog services={services} />
}

export default BlogPage
