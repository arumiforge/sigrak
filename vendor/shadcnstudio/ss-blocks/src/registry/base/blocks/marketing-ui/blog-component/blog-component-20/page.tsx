import Blog from '@/components/shadcn-studio/blocks/blog-component-20/blog-component-20'

const posts = [
  {
    slug: 'scalable-design-systems',
    images: [
      'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/blog/image-1.png',
      'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/blog/image-15.png'
    ],
    imageAlt: 'Designer arranging UI component cards on a whiteboard',
    category: 'Design',
    title: 'How to Build a Scalable Design System from Scratch',
    excerpt:
      'A practical framework for creating design tokens, component libraries, and documentation that scale with your product.',
    author: 'Nolan Carder',
    authorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png',
    authorRole: 'Product Designer',
    publishedAt: '2026-08-12',
    readTime: '6 min read'
  },
  {
    slug: 'modern-state-management',
    images: [
      'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/blog/image-2.png',
      'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/blog/image-16.png'
    ],
    imageAlt: 'Developer reviewing code on a laptop screen',
    category: 'Development',
    title: 'Modern State Management Patterns in React',
    excerpt: 'Compare context, atoms, and server state libraries to pick the right tool for your next React project.',
    author: 'Zaire Vetrovs',
    authorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png',
    authorRole: 'Frontend Engineer',
    publishedAt: '2026-08-05',
    readTime: '8 min read'
  },
  {
    slug: 'content-strategies-that-convert',
    images: [
      'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/blog/image-3.png',
      'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/blog/image-17.png'
    ],
    imageAlt: 'Marketer planning a content calendar on a desk',
    category: 'Marketing',
    title: 'Content Strategies That Actually Convert in 2026',
    excerpt:
      'Move beyond vanity metrics with a content playbook built around intent, distribution, and measurable pipeline.',
    author: 'Anika Franci',
    authorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-3.png',
    authorRole: 'Content Strategist',
    publishedAt: '2026-07-29',
    readTime: '5 min read'
  },
  {
    slug: 'user-feedback-to-roadmap',
    images: [
      'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/blog/image-4.png',
      'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/blog/image-18.png'
    ],
    imageAlt: 'Product manager sorting sticky notes on a roadmap board',
    category: 'Product',
    title: 'Turning User Feedback into a Winning Roadmap',
    excerpt: 'A repeatable process for triaging feedback, spotting patterns, and prioritizing what to build next.',
    author: 'Phillip George',
    authorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-4.png',
    authorRole: 'Product Manager',
    publishedAt: '2026-07-21',
    readTime: '7 min read'
  },
  {
    slug: 'what-founders-get-wrong-about-pricing',
    images: [
      'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/blog/image-5.png',
      'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/blog/image-23.png'
    ],
    imageAlt: 'Founder presenting pricing charts in a meeting',
    category: 'Business',
    title: 'What Founders Get Wrong About Pricing',
    excerpt: 'Common pricing mistakes early-stage teams make, and a simple framework to fix them before they cost you.',
    author: 'Courtney Henry',
    authorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-5.png',
    authorRole: 'Founder',
    publishedAt: '2026-07-14',
    readTime: '4 min read'
  },
  {
    slug: 'dark-mode-done-right',
    images: [
      'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/blog/image-6.png',
      'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/blog/image-24.png'
    ],
    imageAlt: 'Interface mockups shown in dark theme on a monitor',
    category: 'Design',
    title: 'Dark Mode Done Right: A Practical Guide',
    excerpt: 'Color tokens, contrast rules, and testing tips for a dark theme that feels intentional, not inverted.',
    author: 'Devon Lane',
    authorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-6.png',
    authorRole: 'UI Designer',
    publishedAt: '2026-07-06',
    readTime: '5 min read'
  },
  {
    slug: 'shipping-faster-with-server-components',
    images: [
      'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/blog/image-8.png',
      'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/blog/image-25.png'
    ],
    imageAlt: 'Engineer monitoring build pipelines on multiple screens',
    category: 'Development',
    title: 'Shipping Faster with Server Components',
    excerpt: 'How moving data fetching to the server cut our bundle size and simplified loading states across the app.',
    author: 'Zaire Vetrovs',
    authorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png',
    authorRole: 'Frontend Engineer',
    publishedAt: '2026-06-28',
    readTime: '6 min read'
  },
  {
    slug: 'seo-fundamentals-for-startups',
    images: [
      'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/blog/image-10.png',
      'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/blog/image-26.png'
    ],
    imageAlt: 'Analytics dashboard showing organic search traffic',
    category: 'Marketing',
    title: 'SEO Fundamentals Every Startup Should Know',
    excerpt: 'The technical and content basics that compound over time, without hiring a full SEO team on day one.',
    author: 'Anika Franci',
    authorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-3.png',
    authorRole: 'Content Strategist',
    publishedAt: '2026-06-19',
    readTime: '5 min read'
  },
  {
    slug: 'onboarding-flows-users-finish',
    images: [
      'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/blog/image-11.png',
      'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/blog/image-27.png'
    ],
    imageAlt: 'Mobile app onboarding screens laid out side by side',
    category: 'Product',
    title: 'Designing Onboarding Flows Users Actually Finish',
    excerpt: 'Reduce drop-off with progressive disclosure, smart defaults, and checkpoints that celebrate quick wins.',
    author: 'Phillip George',
    authorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-4.png',
    authorRole: 'Product Manager',
    publishedAt: '2026-06-10',
    readTime: '6 min read'
  },
  {
    slug: 'bootstrapped-vs-funded',
    images: [
      'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/blog/image-12.png',
      'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/blog/image-28.png'
    ],
    imageAlt: 'Two founders discussing growth plans over a laptop',
    category: 'Business',
    title: 'Bootstrapped vs Funded: Choosing Your Growth Path',
    excerpt: 'Trade-offs in control, speed, and risk to help you decide how to finance your next stage of growth.',
    author: 'Courtney Henry',
    authorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-5.png',
    authorRole: 'Founder',
    publishedAt: '2026-06-02',
    readTime: '7 min read'
  },
  {
    slug: 'micro-interactions-that-feel-alive',
    images: [
      'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/blog/image-13.png',
      'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/blog/image-29.png'
    ],
    imageAlt: 'Close-up of an animated button interaction on a screen',
    category: 'Design',
    title: 'Micro-interactions That Make Interfaces Feel Alive',
    excerpt: 'Small motion details that add clarity and delight, and where restraint matters more than flash.',
    author: 'Nolan Carder',
    authorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png',
    authorRole: 'Product Designer',
    publishedAt: '2026-05-25',
    readTime: '4 min read'
  },
  {
    slug: 'web-performance-budgets',
    images: [
      'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/blog/image-14.png',
      'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/blog/image-30.png'
    ],
    imageAlt: 'Performance metrics dashboard with load time charts',
    category: 'Development',
    title: 'A Practical Guide to Web Performance Budgets',
    excerpt: 'Set, track, and enforce performance budgets so regressions get caught before they reach production.',
    author: 'Marcus Webb',
    authorImage: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-7.png',
    authorRole: 'Engineering Lead',
    publishedAt: '2026-05-18',
    readTime: '6 min read'
  }
]

const BlogPage = () => {
  return <Blog posts={posts} />
}

export default BlogPage
