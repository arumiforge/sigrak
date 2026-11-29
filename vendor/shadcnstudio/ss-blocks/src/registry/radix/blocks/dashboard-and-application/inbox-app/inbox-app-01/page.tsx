// Component Imports
import Inbox01 from '@/components/shadcn-studio/blocks/inbox-app-01/inbox-app-01'

// Type Imports
import type {
  Contact,
  Conversation,
  InboxFolder,
  InboxView,
  SavedReply,
  TeamInbox,
  Teammate
} from '@/components/shadcn-studio/blocks/inbox-app-01/inbox-app-01'

const avatar = (n: number) => `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${n}.png`

const now = Date.now()
const minutesAgo = (m: number) => new Date(now - m * 60_000).toISOString()
const hoursAgo = (h: number) => minutesAgo(h * 60)
const daysAgo = (d: number) => hoursAgo(d * 24)

const currentUser: Teammate = {
  id: 'u-aidesk',
  name: 'Shadcn Studio',
  initials: 'SS',
  avatar: avatar(1)
}

const teammates: Teammate[] = [
  currentUser,
  { id: 'u-sarah', name: 'Sarah Lee', initials: 'SL', avatar: avatar(2) },
  { id: 'u-marco', name: 'Marco Rossi', initials: 'MR', avatar: avatar(3) },
  { id: 'u-priya', name: 'Priya Patel', initials: 'PP', avatar: avatar(4) }
]

const contacts: Contact[] = [
  {
    id: 'r-1',
    name: 'Lucas Silva',
    initials: 'LS',
    email: 'lucas@vendaja.br',
    company: 'Vendaja',
    location: 'São Paulo, Brazil',
    avatar: avatar(19),
    status: 'away'
  },
  {
    id: 'r-2',
    name: 'Emma Garcia',
    initials: 'EG',
    email: 'emma.garcia@nimbus.co',
    company: 'Nimbus',
    location: 'Madrid, Spain',
    avatar: avatar(13),
    status: 'away'
  },
  {
    id: 'r-3',
    name: 'Noah Williams',
    initials: 'NW',
    email: 'noah@brightlabs.io',
    company: 'Bright Labs',
    location: 'Austin, USA',
    avatar: avatar(12),
    status: 'online'
  },
  {
    id: 'r-4',
    name: 'Mia Johnson',
    initials: 'MJ',
    email: 'mia@datapeak.io',
    company: 'DataPeak',
    location: 'San Francisco, USA',
    avatar: avatar(18),
    status: 'online'
  },
  {
    id: 'r-5',
    name: 'James Okafor',
    initials: 'JO',
    email: 'james@scaleup.africa',
    company: 'ScaleUp',
    location: 'Lagos, Nigeria',
    avatar: avatar(16),
    status: 'online'
  },
  {
    id: 'r-6',
    name: 'Charlotte Dubois',
    initials: 'CD',
    email: 'charlotte@atelier.fr',
    company: 'Atelier',
    location: 'Paris, France',
    avatar: avatar(20),
    status: 'online'
  },
  {
    id: 'r-7',
    name: 'Sophia Müller',
    initials: 'SM',
    email: 'sophia@devhaus.de',
    company: 'DevHaus',
    location: 'Berlin, Germany',
    avatar: avatar(15),
    status: 'offline'
  },
  {
    id: 'r-8',
    name: 'Aarav Shah',
    initials: 'AS',
    email: 'aarav@silversunshine.in',
    company: 'Silver Sunshine',
    location: 'Mumbai, India',
    avatar: avatar(9),
    status: 'offline'
  },
  {
    id: 'r-9',
    name: 'Liam Chen',
    initials: 'LC',
    email: 'liam@pixelforge.design',
    company: 'PixelForge',
    location: 'Singapore',
    avatar: avatar(14),
    status: 'online'
  },
  {
    id: 'r-10',
    name: 'Ava Rossi',
    initials: 'AR',
    email: 'ava@studiorossi.it',
    company: 'Studio Rossi',
    location: 'Milan, Italy',
    avatar: avatar(17),
    status: 'offline'
  },
  {
    id: 'r-12',
    name: 'Olivia Bennett',
    initials: 'OB',
    email: 'olivia@purplebow.com',
    company: 'Purple Bow',
    location: 'London, UK',
    avatar: avatar(5),
    status: 'online'
  },
  {
    id: 'r-13',
    name: 'Rachel Mayer',
    initials: 'RM',
    email: 'rmayer@bizcentralhelp.com',
    company: 'BizCentral',
    location: 'Chicago, USA',
    avatar: avatar(8),
    status: 'away'
  },
  {
    id: 'r-14',
    name: 'Store Menen',
    initials: 'SM',
    email: 'storemenen@gmail.com',
    location: 'Addis Ababa, Ethiopia',
    avatar: avatar(11),
    status: 'offline'
  },
  {
    id: 'c-user-3',
    name: 'giang-hd',
    initials: 'GH',
    email: 'giang.hd@gmail.com',
    location: 'Vietnam',
    avatar: avatar(6),
    status: 'offline'
  },
  {
    id: 'c-lead-9',
    name: 'ransom@malware.com',
    initials: '?',
    email: 'ransom@malware.com',
    avatar: avatar(7),
    status: 'offline'
  },
  {
    id: 'c-lead-10',
    name: 'Promo Mailer',
    initials: 'PM',
    email: 'promos@example.com',
    avatar: avatar(10),
    status: 'offline'
  }
]

const inboxFolders: InboxFolder[] = [
  { id: 'you', title: 'Your inbox' },
  { id: 'mentions', title: 'Mentions' },
  { id: 'created', title: 'Created by you' },
  { id: 'all', title: 'All' },
  { id: 'unassigned', title: 'Unassigned' },
  { id: 'spam', title: 'Spam' }
]

const inboxViews: InboxView[] = [
  { id: 'starred', title: 'Starred' },
  { id: 'priority', title: 'High priority' },
  { id: 'snoozed', title: 'Snoozed' }
]

const teamInboxes: TeamInbox[] = [
  { id: 'marketing', name: 'Marketing Team' },
  { id: 'billing', name: 'Billing' },
  { id: 'success', name: 'Customer Success' }
]

const knownTags = [
  'pre-sales',
  'license',
  'billing',
  'refund',
  'spam',
  'customisation',
  'support',
  'bug',
  'invoice',
  'feedback',
  'design',
  'feature-request',
  'account',
  'urgent',
  'enterprise'
]

const savedReplies: SavedReply[] = [
  {
    id: 'sr-1',
    title: 'Greeting',
    body: 'Hi there 👋 Thanks for reaching out to Shadcn Studio — how can I help you today?'
  },
  {
    id: 'sr-2',
    title: 'License info',
    body: 'Our standard license covers a single end product. For multiple client projects, an extended or bulk license is the right fit.'
  },
  {
    id: 'sr-3',
    title: 'Refund policy',
    body: 'We can process a refund within 14 days of purchase if the template has not been heavily used. Could you share your order ID?'
  },
  {
    id: 'sr-4',
    title: 'Ask for details',
    body: 'Could you share a few more details (and a screenshot if possible) so I can look into this for you?'
  },
  {
    id: 'sr-5',
    title: 'Closing',
    body: 'Glad I could help! I will close this for now — just reply anytime to reopen it. 🙌'
  }
]

const conversations: Conversation[] = [
  {
    id: 'c-1',
    subject: 'Purple Bow from United States',
    contactId: 'r-12',
    channel: 'chat',
    status: 'open',
    priority: 'medium',
    assigneeId: currentUser.id,
    teamInbox: null,
    tags: ['pre-sales', 'license'],
    unreadCount: 0,
    starred: true,
    mentioned: false,
    createdByMe: false,
    isSpam: false,
    createdAt: daysAgo(4),
    updatedAt: hoursAgo(3),
    messages: [
      {
        id: 'm-1-1',
        authorId: currentUser.id,
        authorType: 'agent',
        content: "Hi there 👋 I'm here from Shadcn Studio to answer your pre-sales, license & customisation queries.",
        createdAt: daysAgo(4),
        delivery: 'seen'
      },
      {
        id: 'm-1-2',
        authorId: 'r-12',
        authorType: 'customer',
        content: 'Hi! Does the template come with a single-app commercial license?',
        createdAt: daysAgo(4)
      },
      {
        id: 'm-1-3',
        authorId: currentUser.id,
        authorType: 'agent',
        content: 'Yes — the standard license covers one end product that end users are not charged for.',
        createdAt: daysAgo(4),
        delivery: 'seen'
      },
      {
        id: 'm-1-4',
        authorId: 'r-12',
        authorType: 'customer',
        content: 'Perfect. And can I use it for a client project that I bill for?',
        createdAt: hoursAgo(5)
      },
      {
        id: 'm-1-5',
        authorId: currentUser.id,
        authorType: 'agent',
        content:
          'For client work you would want the Extended license — it covers a single end product that end users can be charged for.',
        createdAt: hoursAgo(3),
        delivery: 'seen'
      }
    ]
  },
  {
    id: 'c-2',
    subject: 'Refund request for duplicate purchase',
    contactId: 'c-user-3',
    channel: 'email',
    status: 'open',
    priority: 'high',
    assigneeId: currentUser.id,
    teamInbox: null,
    tags: ['billing', 'refund'],
    unreadCount: 2,
    starred: false,
    mentioned: false,
    createdByMe: false,
    isSpam: false,
    createdAt: hoursAgo(6),
    updatedAt: hoursAgo(3),
    messages: [
      {
        id: 'm-2-1',
        authorId: 'c-user-3',
        authorType: 'customer',
        content: 'I was charged twice for the same template. Can you refund the duplicate order?',
        createdAt: hoursAgo(6)
      },
      {
        id: 'm-2-2',
        authorId: currentUser.id,
        authorType: 'agent',
        content: 'Thanks for reaching out — sorry about that! Could you share both order IDs so I can verify?',
        createdAt: hoursAgo(5),
        delivery: 'seen'
      },
      {
        id: 'm-2-3',
        authorId: 'c-user-3',
        authorType: 'customer',
        content: 'Sure: #SS-10231 and #SS-10232, both dated yesterday.',
        createdAt: hoursAgo(4)
      },
      {
        id: 'm-2-4',
        authorId: currentUser.id,
        authorType: 'agent',
        content:
          'Confirmed — #SS-10232 is a duplicate. I have initiated a refund; it should land in 5–7 business days.',
        createdAt: hoursAgo(3),
        delivery: 'not-seen'
      }
    ]
  },
  {
    id: 'c-3',
    subject: 'Suspicious attachment',
    contactId: 'c-lead-9',
    channel: 'email',
    status: 'open',
    priority: 'none',
    assigneeId: null,
    teamInbox: null,
    tags: ['spam'],
    unreadCount: 1,
    starred: false,
    mentioned: false,
    createdByMe: false,
    isSpam: true,
    createdAt: hoursAgo(4),
    updatedAt: hoursAgo(4),
    messages: [
      {
        id: 'm-3-1',
        authorId: 'c-lead-9',
        authorType: 'customer',
        content: 'Unsolicited promotional message — automatically sorted into Spam.',
        createdAt: hoursAgo(4)
      }
    ]
  },
  {
    id: 'c-5',
    subject: 'Bulk license for agency',
    contactId: 'r-13',
    channel: 'chat',
    status: 'open',
    priority: 'high',
    assigneeId: 'u-marco',
    teamInbox: 'marketing',
    tags: ['pre-sales', 'enterprise'],
    unreadCount: 0,
    starred: false,
    mentioned: false,
    createdByMe: false,
    isSpam: false,
    createdAt: hoursAgo(6),
    updatedAt: hoursAgo(6),
    messages: [
      {
        id: 'm-5-1',
        authorId: 'r-13',
        authorType: 'customer',
        content: 'We are an agency and need licenses for 12 client projects. Do you offer bulk pricing?',
        createdAt: hoursAgo(6)
      },
      {
        id: 'm-5-2',
        authorId: 'u-marco',
        authorType: 'agent',
        content:
          'We do offer agency and bulk pricing! For 12 client projects an Extended license per project is typical, with a volume discount.',
        createdAt: hoursAgo(6),
        delivery: 'sent'
      }
    ]
  },
  {
    id: 'c-6',
    subject: 'Silver Sunshine from India',
    contactId: 'r-8',
    channel: 'chat',
    status: 'snoozed',
    priority: 'medium',
    assigneeId: currentUser.id,
    teamInbox: null,
    tags: ['customisation'],
    unreadCount: 0,
    starred: false,
    mentioned: false,
    createdByMe: true,
    isSpam: false,
    createdAt: daysAgo(4),
    updatedAt: daysAgo(4),
    messages: [
      {
        id: 'm-6-1',
        authorId: currentUser.id,
        authorType: 'agent',
        content: 'Following up on your customisation request — did the RTL setup work for you?',
        createdAt: daysAgo(4),
        delivery: 'seen'
      },
      {
        id: 'm-6-2',
        authorId: 'r-8',
        authorType: 'customer',
        content: 'Almost — the layout flips correctly, but a few icons still point the wrong way.',
        createdAt: daysAgo(4)
      },
      {
        id: 'm-6-3',
        authorId: currentUser.id,
        authorType: 'agent',
        content:
          'Those are the directional icons — wrap them with the logical-flip utility and they will mirror in RTL.',
        createdAt: daysAgo(4),
        delivery: 'sent'
      }
    ]
  },
  {
    id: 'c-9',
    subject: 'Dark mode toggle not persisting',
    contactId: 'r-3',
    channel: 'chat',
    status: 'open',
    priority: 'medium',
    assigneeId: currentUser.id,
    teamInbox: null,
    tags: ['bug', 'support'],
    unreadCount: 1,
    starred: false,
    mentioned: false,
    createdByMe: false,
    isSpam: false,
    createdAt: hoursAgo(2),
    updatedAt: minutesAgo(20),
    suggestions: ['Could you share your browser?', 'Can you try clearing local storage?'],
    messages: [
      {
        id: 'm-9-1',
        authorId: 'r-3',
        authorType: 'customer',
        content: 'The theme toggle resets to light mode after I refresh the page. Any idea why?',
        createdAt: hoursAgo(2)
      },
      {
        id: 'm-9-2',
        authorId: currentUser.id,
        authorType: 'agent',
        content: 'Hi Noah! Thanks for flagging this. Which browser and version are you on?',
        createdAt: minutesAgo(110),
        delivery: 'seen'
      },
      {
        id: 'm-9-3',
        authorId: 'r-3',
        authorType: 'customer',
        content: 'Chrome 121 on Windows 11.',
        createdAt: minutesAgo(100)
      },
      {
        id: 'm-9-7',
        authorId: 'r-3',
        authorType: 'customer',
        content: 'Oh… I do have a privacy cleaner. Let me whitelist your domain and test.',
        createdAt: minutesAgo(40)
      },
      {
        id: 'm-9-8',
        authorId: currentUser.id,
        authorType: 'agent',
        content:
          'Perfect — whitelisting should fix it since we persist the theme in localStorage. Let me know how it goes!',
        createdAt: minutesAgo(20),
        delivery: 'seen'
      }
    ]
  },
  {
    id: 'c-10',
    subject: 'Invoice for extended license',
    contactId: 'r-2',
    channel: 'email',
    status: 'open',
    priority: 'high',
    assigneeId: null,
    teamInbox: 'billing',
    tags: ['billing', 'invoice'],
    unreadCount: 3,
    starred: false,
    mentioned: false,
    createdByMe: false,
    isSpam: false,
    createdAt: hoursAgo(8),
    updatedAt: hoursAgo(1),
    messages: [
      {
        id: 'm-10-1',
        authorId: 'r-2',
        authorType: 'customer',
        content: 'Could you send a proper invoice with our VAT number for the extended license?',
        createdAt: hoursAgo(8)
      },
      {
        id: 'm-10-2',
        authorId: currentUser.id,
        authorType: 'agent',
        content: 'Of course! Could you share the VAT number and the billing address to put on the invoice?',
        createdAt: hoursAgo(6),
        delivery: 'seen'
      },
      {
        id: 'm-10-4',
        authorId: currentUser.id,
        authorType: 'agent',
        content: 'Thank you — generating the invoice now. I will attach the PDF here shortly.',
        createdAt: hoursAgo(1),
        delivery: 'sent'
      }
    ]
  },
  {
    id: 'c-11',
    subject: 'Design feedback on dashboard',
    contactId: 'r-9',
    channel: 'chat',
    status: 'open',
    priority: 'low',
    assigneeId: currentUser.id,
    teamInbox: null,
    tags: ['feedback', 'design'],
    unreadCount: 0,
    starred: true,
    mentioned: true,
    createdByMe: false,
    isSpam: false,
    createdAt: daysAgo(1),
    updatedAt: minutesAgo(45),
    suggestions: ['Thanks for the detailed feedback!', 'Mind sharing the Figma file?'],
    messages: [
      {
        id: 'm-11-1',
        authorId: 'r-9',
        authorType: 'customer',
        content: 'Loving the new dashboard! Sharing a quick mockup for the tweaks we discussed.',
        createdAt: hoursAgo(2)
      },
      {
        id: 'm-11-2',
        authorId: currentUser.id,
        authorType: 'agent',
        content: 'This looks great, thank you! Quick question — should the sidebar stay collapsible on mobile?',
        createdAt: minutesAgo(95),
        delivery: 'seen'
      },
      {
        id: 'm-11-3',
        authorId: 'r-9',
        authorType: 'customer',
        content: 'Yes, collapsible on mobile is a must for us.',
        createdAt: minutesAgo(82)
      },
      {
        id: 'm-11-6',
        authorId: currentUser.id,
        authorType: 'agent',
        content: 'Agreed. I will get these tweaks scoped and back to you shortly.',
        createdAt: minutesAgo(45),
        delivery: 'seen'
      }
    ]
  },
  {
    id: 'c-13',
    subject: 'Migration from v3 to v4',
    contactId: 'r-5',
    channel: 'email',
    status: 'snoozed',
    priority: 'medium',
    assigneeId: currentUser.id,
    teamInbox: null,
    tags: ['customisation', 'support'],
    unreadCount: 0,
    starred: false,
    mentioned: false,
    createdByMe: true,
    isSpam: false,
    createdAt: daysAgo(3),
    updatedAt: daysAgo(2),
    suggestions: ['Here is the migration guide', 'Shall we hop on a quick call?'],
    messages: [
      {
        id: 'm-13-2',
        authorId: 'r-5',
        authorType: 'customer',
        content:
          'We are planning the Tailwind v4 upgrade and want to migrate our theme customisations cleanly. Can you help?',
        createdAt: daysAgo(2.8)
      },
      {
        id: 'm-13-3',
        authorId: currentUser.id,
        authorType: 'agent',
        content:
          'Absolutely. The key change is moving your tailwind.config theme values into the new @theme block — have you started the upgrade yet?',
        createdAt: daysAgo(2.5),
        delivery: 'seen'
      },
      {
        id: 'm-13-4',
        authorId: 'r-5',
        authorType: 'customer',
        content: 'Not yet — we will upgrade next sprint and circle back.',
        createdAt: daysAgo(2.3)
      },
      {
        id: 'm-13-1',
        authorId: currentUser.id,
        authorType: 'agent',
        content:
          'Snoozing this until you have upgraded Tailwind — ping me when ready and we will finish the migration.',
        createdAt: daysAgo(2),
        delivery: 'seen'
      }
    ]
  },
  {
    id: 'c-8',
    subject: 'Thanks for the quick fix!',
    contactId: 'r-14',
    channel: 'chat',
    status: 'closed',
    priority: 'none',
    assigneeId: 'u-priya',
    teamInbox: null,
    tags: ['support'],
    unreadCount: 0,
    starred: false,
    mentioned: false,
    createdByMe: false,
    isSpam: false,
    createdAt: daysAgo(4),
    updatedAt: daysAgo(4),
    messages: [
      {
        id: 'm-8-1',
        authorId: 'r-14',
        authorType: 'customer',
        content: 'Thanks a lot, the build error is gone after the patch.',
        createdAt: daysAgo(4)
      },
      {
        id: 'm-8-2',
        authorId: 'u-priya',
        authorType: 'agent',
        content: 'Wonderful — glad the patch sorted it! I will close this out, but reply anytime to reopen. 🙌',
        createdAt: daysAgo(4),
        delivery: 'sent'
      }
    ]
  },
  {
    id: 'c-14',
    subject: 'Great support experience',
    contactId: 'r-10',
    channel: 'chat',
    status: 'closed',
    priority: 'none',
    assigneeId: 'u-priya',
    teamInbox: null,
    tags: ['support'],
    unreadCount: 0,
    starred: false,
    mentioned: false,
    createdByMe: false,
    isSpam: false,
    createdAt: daysAgo(5),
    updatedAt: daysAgo(3),
    messages: [
      {
        id: 'm-14-2',
        authorId: 'r-10',
        authorType: 'customer',
        content: 'Just wanted to say your team was super helpful. Five stars! ⭐',
        createdAt: daysAgo(3)
      },
      {
        id: 'm-14-3',
        authorId: 'u-priya',
        authorType: 'agent',
        content: 'That is wonderful to hear — thanks for letting us know!',
        createdAt: daysAgo(3),
        delivery: 'sent'
      }
    ]
  },
  {
    id: 'c-15',
    subject: 'Feature request: CSV export',
    contactId: 'r-4',
    channel: 'chat',
    status: 'open',
    priority: 'low',
    assigneeId: currentUser.id,
    teamInbox: null,
    tags: ['feature-request'],
    unreadCount: 0,
    starred: false,
    mentioned: true,
    createdByMe: false,
    isSpam: false,
    createdAt: hoursAgo(9),
    updatedAt: minutesAgo(10),
    suggestions: ['Added to our roadmap!', 'What columns do you need exported?'],
    messages: [
      {
        id: 'm-15-1',
        authorId: 'r-4',
        authorType: 'customer',
        content: 'Any chance the tickets table could support CSV export?',
        createdAt: hoursAgo(9)
      },
      {
        id: 'm-15-3',
        authorId: currentUser.id,
        authorType: 'agent',
        content: 'Thanks for the suggestion! Which fields would you need in the export?',
        createdAt: hoursAgo(7),
        delivery: 'sent'
      },
      {
        id: 'm-15-4',
        authorId: 'r-4',
        authorType: 'customer',
        content: 'Subject, status, assignee and the created date would cover it.',
        createdAt: hoursAgo(6)
      },
      {
        id: 'm-15-5',
        authorId: currentUser.id,
        authorType: 'agent',
        content: 'What columns do you need exported?',
        createdAt: minutesAgo(60),
        delivery: 'sent'
      },
      {
        id: 'm-15-2',
        authorId: 'u-sarah',
        authorType: 'note',
        content: '@Shadcn Studio this is the third request this week — worth prioritising?',
        createdAt: minutesAgo(30)
      },
      {
        id: 'm-15-6',
        authorId: currentUser.id,
        authorType: 'agent',
        content: 'Added to our roadmap!',
        createdAt: minutesAgo(10),
        delivery: 'sent'
      }
    ]
  },
  {
    id: 'c-16',
    subject: 'Cannot access account',
    contactId: 'r-1',
    channel: 'email',
    status: 'open',
    priority: 'urgent',
    assigneeId: 'u-sarah',
    teamInbox: null,
    tags: ['account', 'urgent'],
    unreadCount: 0,
    starred: false,
    mentioned: false,
    createdByMe: false,
    isSpam: false,
    createdAt: hoursAgo(3),
    updatedAt: hoursAgo(2),
    messages: [
      {
        id: 'm-16-1',
        authorId: 'r-1',
        authorType: 'customer',
        content: 'I am locked out of my account and the reset email never arrives. This is urgent!',
        createdAt: hoursAgo(3)
      },
      {
        id: 'm-16-2',
        authorId: 'u-sarah',
        authorType: 'agent',
        content:
          'Hi Lucas — so sorry for the trouble. I have just triggered a fresh reset email — could you check your spam folder?',
        createdAt: hoursAgo(2.7),
        delivery: 'sent'
      }
    ]
  },
  {
    id: 'c-17',
    subject: 'Pre-sales: multi-seat plan',
    contactId: 'r-6',
    channel: 'chat',
    status: 'open',
    priority: 'high',
    assigneeId: null,
    teamInbox: null,
    tags: ['pre-sales'],
    unreadCount: 0,
    starred: false,
    mentioned: false,
    createdByMe: true,
    isSpam: false,
    createdAt: hoursAgo(7),
    updatedAt: hoursAgo(6),
    messages: [
      {
        id: 'm-17-1',
        authorId: 'r-6',
        authorType: 'customer',
        content: 'Do you offer a multi-seat plan for a team of 8 designers?',
        createdAt: hoursAgo(7)
      },
      {
        id: 'm-17-2',
        authorId: currentUser.id,
        authorType: 'agent',
        content:
          'We do! Our team plans scale per seat with volume discounts starting at 5 seats. Is this all for a single workspace?',
        createdAt: hoursAgo(6),
        delivery: 'sent'
      }
    ]
  },
  {
    id: 'c-18',
    subject: 'Promotional bulk email',
    contactId: 'c-lead-10',
    channel: 'email',
    status: 'open',
    priority: 'none',
    assigneeId: null,
    teamInbox: null,
    tags: ['spam'],
    unreadCount: 1,
    starred: false,
    mentioned: false,
    createdByMe: false,
    isSpam: true,
    createdAt: hoursAgo(10),
    updatedAt: hoursAgo(10),
    messages: [
      {
        id: 'm-18-1',
        authorId: 'c-lead-10',
        authorType: 'customer',
        content: 'Generic marketing blast from an unrecognised sender.',
        createdAt: hoursAgo(10)
      }
    ]
  }
]

const Inbox01Page = () => {
  return (
    <Inbox01
      conversations={conversations}
      contacts={contacts}
      teammates={teammates}
      currentUser={currentUser}
      inboxFolders={inboxFolders}
      inboxViews={inboxViews}
      teamInboxes={teamInboxes}
      savedReplies={savedReplies}
      knownTags={knownTags}
    />
  )
}

export default Inbox01Page
