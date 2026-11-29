// Component Imports
import EventCalendar06 from '@/components/shadcn-studio/blocks/event-calendar-06/event-calendar-06'

// Type Imports
import type {
  Platform,
  Post,
  PostLabel,
  PostStatus,
  SocialAccount
} from '@/components/shadcn-studio/blocks/event-calendar-06/event-calendar-06'

const AVATAR = (id: number) => `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${id}.png`

const accounts: SocialAccount[] = [
  { id: 'john', name: 'John Carter', handle: '@johncarter', avatar: AVATAR(74), platforms: ['x', 'linkedin'] },
  { id: 'sarah', name: 'Sarah Bennett', handle: '@sarahbennett', avatar: AVATAR(76), platforms: ['x', 'instagram'] },
  { id: 'michael', name: 'Michael Chen', handle: '@michaelchen', avatar: AVATAR(77), platforms: ['x', 'linkedin'] },
  { id: 'emma', name: 'Emma Wilson', handle: '@emmawilson', avatar: AVATAR(80), platforms: ['linkedin', 'instagram'] },
  {
    id: 'jordan',
    name: 'Jordan Lee',
    handle: '@jordanlee',
    avatar: AVATAR(78),
    platforms: ['x', 'linkedin', 'instagram']
  }
]

type PostTemplate = {
  accountId: string
  dayOffset: number
  hour: number
  minute?: number
  content: string
  platforms: Platform[]
  label?: PostLabel
  status?: PostStatus
}

const postTemplates: PostTemplate[] = [
  {
    accountId: 'john',
    dayOffset: -4,
    hour: 9,
    minute: 30,
    content: 'We just shipped dark mode for every dashboard template. Which one are you trying first?',
    platforms: ['x', 'linkedin'],
    label: 'engaging'
  },
  {
    accountId: 'sarah',
    dayOffset: -3,
    hour: 11,
    content: 'Tiny interaction, big difference. Micro-animations that make a UI feel alive.',
    platforms: ['instagram'],
    label: 'quick'
  },
  {
    accountId: 'emma',
    dayOffset: -2,
    hour: 10,
    minute: 15,
    content: 'Case study: how we cut onboarding drop-off by 31% with one redesigned screen.',
    platforms: ['linkedin'],
    label: 'engaging'
  },
  {
    accountId: 'michael',
    dayOffset: -1,
    hour: 17,
    minute: 30,
    content: 'Three things I learned building a design system alone for a year.',
    platforms: ['x'],
    label: 'thread'
  },
  {
    accountId: 'jordan',
    dayOffset: 0,
    hour: 8,
    minute: 30,
    content: 'Good morning! Sharing the three tools I open before anything else each day.',
    platforms: ['x', 'linkedin'],
    label: 'quick'
  },
  {
    accountId: 'john',
    dayOffset: 0,
    hour: 13,
    minute: 30,
    content: 'Your UI review starts here. A checklist we use before every launch.',
    platforms: ['x', 'linkedin'],
    label: 'engaging'
  },
  {
    accountId: 'sarah',
    dayOffset: 0,
    hour: 21,
    content: 'POV: your hero section looks great on desktop but breaks on every phone.',
    platforms: ['x', 'instagram'],
    label: 'quick'
  },
  {
    accountId: 'michael',
    dayOffset: 1,
    hour: 9,
    minute: 30,
    content: 'Hot take: most landing pages need fewer sections, not more.',
    platforms: ['x', 'linkedin'],
    label: 'engaging'
  },
  {
    accountId: 'emma',
    dayOffset: 1,
    hour: 16,
    minute: 45,
    content: 'Building an ecommerce site in a weekend? Start with the product page.',
    platforms: ['linkedin']
  },
  {
    accountId: 'jordan',
    dayOffset: 2,
    hour: 11,
    minute: 30,
    content: 'New component drop: command palette with fuzzy search and keyboard shortcuts.',
    platforms: ['x', 'instagram'],
    label: 'product'
  },
  {
    accountId: 'john',
    dayOffset: 3,
    hour: 10,
    content: 'Friday thoughts on AI. A year of building with it, in five lines.',
    platforms: ['x'],
    label: 'quick'
  },
  {
    accountId: 'emma',
    dayOffset: 4,
    hour: 9,
    content: 'Sunday sketch: exploring a new color system for a fintech brand.',
    platforms: ['instagram'],
    status: 'draft'
  },
  {
    accountId: 'sarah',
    dayOffset: 5,
    hour: 9,
    minute: 15,
    content: 'Week ahead: launching the redesigned pricing page. Follow along.',
    platforms: ['x', 'instagram'],
    label: 'product'
  },
  {
    accountId: 'michael',
    dayOffset: 6,
    hour: 15,
    content: 'Thread: the exact stack I use to ship side projects in a weekend.',
    platforms: ['x'],
    label: 'thread'
  },
  {
    accountId: 'jordan',
    dayOffset: 8,
    hour: 12,
    content: 'Release notes v2.4: new data table filters, faster tabs, and 14 fixes.',
    platforms: ['x', 'linkedin'],
    label: 'product'
  },
  {
    accountId: 'emma',
    dayOffset: 9,
    hour: 17,
    content: 'What clients really mean when they say "make it pop".',
    platforms: ['linkedin', 'instagram'],
    label: 'engaging'
  },
  {
    accountId: 'john',
    dayOffset: 11,
    hour: 14,
    content: 'Q4 roadmap preview: templates, themes, and a few surprises.',
    platforms: ['x', 'linkedin'],
    status: 'draft'
  }
]

const buildMetrics = (index: number) => ({
  impressions: 1800 + ((index * 937) % 9000),
  likes: 60 + ((index * 41) % 420),
  comments: 4 + ((index * 7) % 38),
  reposts: 2 + ((index * 5) % 60)
})

const posts: Post[] = postTemplates.map((template, index) => {
  const status = template.status ?? (template.dayOffset < 0 ? 'published' : 'scheduled')

  return {
    id: `p${index + 1}`,
    accountId: template.accountId,
    content: template.content,
    platforms: template.platforms,
    label: template.label,
    status,
    startMinutes: template.hour * 60 + (template.minute ?? 0),
    dayOffset: template.dayOffset,
    metrics: status === 'published' ? buildMetrics(index) : undefined
  }
})

const EventCalendar06Page = () => {
  return <EventCalendar06 accounts={accounts} posts={posts} />
}

export default EventCalendar06Page
