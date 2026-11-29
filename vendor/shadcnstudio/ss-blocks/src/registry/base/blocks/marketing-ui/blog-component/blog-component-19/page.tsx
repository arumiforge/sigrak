import Blog from '@/components/shadcn-studio/blocks/blog-component-19/blog-component-19'

const posts = [
  {
    slug: 'why-your-skin-feels-unclear',
    category: 'Skin Analysis',
    title: 'Why Your Skin Feels Unclear',
    description: 'Understand what causes skin concerns and how a proper skin analysis helps find the right treatment.',
    publishedAt: '2026-06-15',
    readTime: '5 min',
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/Insight-hero-images/insight-1.png'
  },
  {
    slug: 'why-breakouts-keep-coming-back',
    category: 'Acne Care',
    title: 'Why Breakouts Keep Coming Back',
    description: 'Learn what triggers recurring breakouts and how consistent acne care keeps skin clear.',
    publishedAt: '2026-06-08',
    readTime: '3 min',
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/Insight-hero-images/insight-2.png'
  },
  {
    slug: 'why-dark-spots-take-time',
    category: 'Pigmentation',
    title: 'Why Dark Spots Take Time',
    description: 'Explore why pigmentation appears and how safe treatment improves tone.',
    publishedAt: '2026-05-11',
    readTime: '5 min',
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/Insight-hero-images/insight-3.png'
  }
]

const BlogPage = () => {
  return <Blog posts={posts} />
}

export default BlogPage
