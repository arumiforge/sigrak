// Component Imports
import Inbox02 from '@/components/shadcn-studio/blocks/inbox-app-02/inbox-app-02'

// Type Imports
import type { Agent, Requester, Ticket } from '@/components/shadcn-studio/blocks/inbox-app-02/inbox-app-02'

const avatar = (n: number) => `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${n}.png`

const now = Date.now()
const minutesAgo = (m: number) => new Date(now - m * 60_000).toISOString()
const hoursAgo = (h: number) => minutesAgo(h * 60)
const daysAgo = (d: number) => hoursAgo(d * 24)
const daysFromNow = (d: number) => new Date(now + d * 24 * 60 * 60 * 1000).toISOString()

const currentAgentId = 'u-aidesk'

const agents: Agent[] = [
  { id: currentAgentId, name: 'Shadcn Studio', initials: 'SS', avatar: avatar(1) },
  { id: 'u-sarah', name: 'Sarah Lee', initials: 'SL', avatar: avatar(2) },
  { id: 'u-marco', name: 'Marco Rossi', initials: 'MR', avatar: avatar(3) },
  { id: 'u-priya', name: 'Priya Patel', initials: 'PP', avatar: avatar(4) }
]

const requesters: Requester[] = [
  { id: 'r-1', name: 'Lucas Silva', initials: 'LS', email: 'lucas@vendaja.br', company: 'Vendaja', avatar: avatar(19) },
  {
    id: 'r-2',
    name: 'Emma Garcia',
    initials: 'EG',
    email: 'emma.garcia@nimbus.co',
    company: 'Nimbus',
    avatar: avatar(13)
  },
  {
    id: 'r-3',
    name: 'Noah Williams',
    initials: 'NW',
    email: 'noah@brightlabs.io',
    company: 'Bright Labs',
    avatar: avatar(12)
  },
  { id: 'r-4', name: 'Mia Johnson', initials: 'MJ', email: 'mia@datapeak.io', company: 'DataPeak', avatar: avatar(18) },
  {
    id: 'r-5',
    name: 'James Okafor',
    initials: 'JO',
    email: 'james@scaleup.africa',
    company: 'ScaleUp',
    avatar: avatar(16)
  },
  {
    id: 'r-6',
    name: 'Charlotte Dubois',
    initials: 'CD',
    email: 'charlotte@atelier.fr',
    company: 'Atelier',
    avatar: avatar(20)
  },
  {
    id: 'r-9',
    name: 'Liam Chen',
    initials: 'LC',
    email: 'liam@pixelforge.design',
    company: 'PixelForge',
    avatar: avatar(14)
  },
  {
    id: 'r-15',
    name: 'Faiza Naasi',
    initials: 'FN',
    email: 'faiza@nordkit.se',
    company: 'Nordkit',
    avatar: avatar(7)
  },
  {
    id: 'r-16',
    name: 'Marcus Webb',
    initials: 'MW',
    email: 'marcus@northstar.io',
    company: 'NorthStar',
    avatar: avatar(6)
  },
  { id: 'c-lead-10', name: 'Promo Mailer', initials: 'PM', email: 'promos@example.com', avatar: avatar(10) }
]

const knownTags = [
  'account',
  'auth',
  'billing',
  'invoice',
  'reporting',
  'feature-request',
  'migration',
  'docs',
  'bug',
  'theming',
  'charts',
  'safari',
  'inbox',
  'sso',
  'onboarding',
  'spam',
  'timezone'
]

const tickets: Ticket[] = [
  {
    id: 't-1001',
    number: 1001,
    subject: 'Cannot reset password — reset email never arrives',
    description:
      'A customer reports that the password reset email is not being delivered. They have checked spam and tried multiple times over the last hour.',
    requesterId: 'r-1',
    status: 'open',
    priority: 'urgent',
    type: 'incident',
    channel: 'email',
    assigneeId: currentAgentId,
    tags: ['account', 'auth'],
    createdAt: hoursAgo(2),
    updatedAt: hoursAgo(1),
    dueAt: hoursAgo(1),
    comments: [
      {
        id: 'c-1',
        authorId: 'r-1',
        authorType: 'requester',
        content: 'I still cannot log in — this is blocking my whole team.',
        createdAt: hoursAgo(2)
      },
      {
        id: 'c-2',
        authorId: currentAgentId,
        authorType: 'agent',
        content: 'Thanks Lucas — checking our email logs now. Could you confirm the exact address on the account?',
        createdAt: hoursAgo(1)
      }
    ]
  },
  {
    id: 't-1002',
    number: 1002,
    subject: 'Invoice total does not match the plan price',
    description:
      'The invoice shows a higher amount than the advertised annual plan. Requester wants a breakdown and a correction.',
    requesterId: 'r-2',
    status: 'in_progress',
    priority: 'high',
    type: 'problem',
    channel: 'email',
    assigneeId: 'u-sarah',
    tags: ['billing', 'invoice'],
    createdAt: daysAgo(1),
    updatedAt: hoursAgo(3),
    dueAt: daysFromNow(1),
    comments: [
      {
        id: 'c-3',
        authorId: 'r-2',
        authorType: 'requester',
        content: 'Could you send the VAT breakdown for invoice #SS-10231?',
        createdAt: daysAgo(1)
      },
      {
        id: 'c-4',
        authorId: 'u-sarah',
        authorType: 'note',
        content: 'Finance confirmed a proration line was added. Preparing a corrected invoice.',
        createdAt: hoursAgo(4)
      }
    ]
  },
  {
    id: 't-1004',
    number: 1004,
    subject: 'Feature request: CSV export for the tickets table',
    description: 'Requester would like to export the filtered tickets list to CSV for reporting.',
    requesterId: 'r-4',
    status: 'open',
    priority: 'low',
    type: 'feature_request',
    channel: 'chat',
    assigneeId: currentAgentId,
    tags: ['feature-request', 'reporting'],
    createdAt: daysAgo(2),
    updatedAt: daysAgo(1),
    dueAt: null,
    comments: [
      {
        id: 'c-1004-1',
        authorId: 'r-4',
        authorType: 'requester',
        content:
          'Would it be possible to export the filtered tickets list to CSV? We build our weekly reports by hand right now.',
        createdAt: daysAgo(1.8)
      },
      {
        id: 'c-1004-2',
        authorId: currentAgentId,
        authorType: 'agent',
        content: 'Great suggestion! Which columns matter most for your report — status, assignee, timestamps?',
        createdAt: daysAgo(1.4)
      },
      {
        id: 'c-1004-3',
        authorId: 'r-4',
        authorType: 'requester',
        content: 'Mainly subject, status, assignee and the created date.',
        createdAt: daysAgo(1.2)
      }
    ]
  },
  {
    id: 't-1005',
    number: 1005,
    subject: 'How do I migrate from v3 to v4?',
    description: 'Customer needs guidance migrating their theme customisations after upgrading Tailwind.',
    requesterId: 'r-5',
    status: 'on_hold',
    priority: 'medium',
    type: 'question',
    channel: 'email',
    assigneeId: currentAgentId,
    tags: ['migration', 'docs'],
    createdAt: daysAgo(3),
    updatedAt: daysAgo(2),
    dueAt: daysFromNow(3),
    comments: [
      {
        id: 'c-1005-1',
        authorId: 'r-5',
        authorType: 'requester',
        content:
          'We just upgraded Tailwind and our theme customisations broke. What is the recommended way to migrate from v3 to v4?',
        createdAt: daysAgo(2.8)
      },
      {
        id: 'c-1005-2',
        authorId: currentAgentId,
        authorType: 'agent',
        content:
          'Happy to guide you. Most breakages come from the new @theme tokens replacing the old config — are you using a custom tailwind.config.js today?',
        createdAt: daysAgo(2.5)
      },
      {
        id: 'c-1005-4',
        authorId: currentAgentId,
        authorType: 'note',
        content:
          'On hold until they finish the Tailwind upgrade on their side; will resume the token migration once they confirm.',
        createdAt: daysAgo(2.1)
      }
    ]
  },
  {
    id: 't-1006',
    number: 1006,
    subject: 'Dark mode toggle resets after a hard refresh',
    description: 'The theme preference is not persisted after a full page refresh for some users.',
    requesterId: 'r-3',
    status: 'in_progress',
    priority: 'medium',
    type: 'problem',
    channel: 'chat',
    assigneeId: 'u-marco',
    tags: ['bug', 'theming'],
    createdAt: hoursAgo(8),
    updatedAt: minutesAgo(30),
    dueAt: daysFromNow(2),
    comments: [
      {
        id: 'c-1006-1',
        authorId: 'r-3',
        authorType: 'requester',
        content: 'The theme resets to light mode after a hard refresh, but stays if I just navigate around.',
        createdAt: hoursAgo(1)
      },
      {
        id: 'c-1006-2',
        authorId: 'u-marco',
        authorType: 'agent',
        content: 'That points to a privacy extension clearing localStorage on refresh — could you check that?',
        createdAt: minutesAgo(30)
      }
    ]
  },
  {
    id: 't-1016',
    number: 1016,
    subject: 'Charts not rendering in Safari',
    description: 'Reports render blank in Safari 17 but work in Chrome and Firefox.',
    requesterId: 'r-15',
    status: 'open',
    priority: 'medium',
    type: 'incident',
    channel: 'email',
    assigneeId: null,
    tags: ['bug', 'charts', 'safari'],
    createdAt: hoursAgo(12),
    updatedAt: hoursAgo(11),
    dueAt: daysFromNow(2),
    comments: [
      {
        id: 'c-1016-1',
        authorId: 'r-15',
        authorType: 'requester',
        content: 'Our reports render completely blank in Safari 17, but they work fine in Chrome and Firefox.',
        createdAt: hoursAgo(11.8)
      },
      {
        id: 'c-1016-2',
        authorId: currentAgentId,
        authorType: 'agent',
        content:
          'Thanks for the details. Do you see any errors in Safari’s Web Inspector console when the charts fail to load?',
        createdAt: hoursAgo(11.5)
      }
    ]
  },
  {
    id: 't-1017',
    number: 1017,
    subject: 'Add keyboard shortcuts to the inbox',
    description: 'Power users want j/k navigation and quick actions in the inbox.',
    requesterId: 'r-9',
    status: 'open',
    priority: 'low',
    type: 'feature_request',
    channel: 'chat',
    assigneeId: currentAgentId,
    tags: ['feature-request', 'inbox'],
    createdAt: daysAgo(3),
    updatedAt: daysAgo(3),
    dueAt: null,
    comments: [
      {
        id: 'c-1017-1',
        authorId: 'r-9',
        authorType: 'requester',
        content:
          'Any plans to add j/k keyboard navigation and quick actions to the inbox? It would speed up triage a lot.',
        createdAt: daysAgo(3)
      },
      {
        id: 'c-1017-3',
        authorId: currentAgentId,
        authorType: 'note',
        content: 'Feature request for inbox keyboard shortcuts — grouping it with the broader keyboard-nav epic.',
        createdAt: daysAgo(3)
      }
    ]
  },
  {
    id: 't-1018',
    number: 1018,
    subject: 'SSO login redirect loops',
    description: 'SAML SSO users are stuck in a redirect loop after the identity provider callback.',
    requesterId: 'r-16',
    status: 'in_progress',
    priority: 'urgent',
    type: 'incident',
    channel: 'web',
    assigneeId: 'u-marco',
    tags: ['auth', 'sso'],
    createdAt: hoursAgo(5),
    updatedAt: minutesAgo(45),
    dueAt: hoursAgo(1),
    comments: [
      {
        id: 'c-1018-1',
        authorId: 'r-16',
        authorType: 'requester',
        content:
          'This is blocking all of our SSO users — they loop back to the login page right after the Okta callback.',
        createdAt: hoursAgo(4.5)
      },
      {
        id: 'c-1018-3',
        authorId: 'u-marco',
        authorType: 'note',
        content: 'Confirmed an ACS URL mismatch after their recent Okta migration. Applying a config fix on our side.',
        createdAt: hoursAgo(2)
      },
      {
        id: 'c-1018-4',
        authorId: 'u-marco',
        authorType: 'agent',
        content:
          'I’ve updated the ACS endpoint on our end — could you retry the SSO login and let me know if the redirect loop is gone?',
        createdAt: minutesAgo(45)
      }
    ]
  },
  {
    id: 't-1019',
    number: 1019,
    subject: 'Update billing address on the account',
    description: 'Customer moved offices and needs the billing address updated for future invoices.',
    requesterId: 'r-2',
    status: 'resolved',
    priority: 'low',
    type: 'task',
    channel: 'email',
    assigneeId: 'u-sarah',
    tags: ['billing', 'account'],
    createdAt: daysAgo(4),
    updatedAt: daysAgo(2),
    dueAt: null,
    comments: [
      {
        id: 'c-1019-1',
        authorId: 'u-sarah',
        authorType: 'agent',
        content: 'Happy to update that for you — could you confirm the full new billing address and postcode?',
        createdAt: daysAgo(3.5)
      },
      {
        id: 'c-1019-2',
        authorId: 'r-2',
        authorType: 'requester',
        content: 'Sure: 400 Market St, Suite 12, San Francisco, CA 94103, USA.',
        createdAt: daysAgo(3)
      },
      {
        id: 'c-1019-3',
        authorId: 'u-sarah',
        authorType: 'agent',
        content:
          'Updated on the account — it’ll apply from your next invoice. Marking this as resolved, but reply anytime to reopen.',
        createdAt: daysAgo(2)
      }
    ]
  },
  {
    id: 't-1020',
    number: 1020,
    subject: 'Onboarding call follow-up',
    description: 'Schedule a follow-up onboarding session and share the setup checklist.',
    requesterId: 'r-6',
    status: 'open',
    priority: 'medium',
    type: 'task',
    channel: 'phone',
    assigneeId: 'u-priya',
    tags: ['onboarding'],
    createdAt: hoursAgo(9),
    updatedAt: hoursAgo(8),
    dueAt: daysFromNow(1),
    comments: [
      {
        id: 'c-1020-1',
        authorId: 'u-priya',
        authorType: 'agent',
        content:
          'Hi! Following up on your onboarding — are you free Thursday at 2pm for a 30-minute setup walkthrough?',
        createdAt: hoursAgo(8.6)
      },
      {
        id: 'c-1020-2',
        authorId: 'r-6',
        authorType: 'requester',
        content: 'Thursday at 2pm works for us. Could you share the setup checklist beforehand so we can prep?',
        createdAt: hoursAgo(8.3)
      },
      {
        id: 'c-1020-3',
        authorId: 'u-priya',
        authorType: 'agent',
        content: 'Perfect — I’ve emailed the checklist and a calendar invite. Talk Thursday!',
        createdAt: hoursAgo(8)
      }
    ]
  },
  {
    id: 't-1021',
    number: 1021,
    subject: 'Suspected spam ticket',
    description: 'Auto-generated promotional message flagged as spam.',
    requesterId: 'c-lead-10',
    status: 'closed',
    priority: 'low',
    type: 'question',
    channel: 'email',
    assigneeId: null,
    tags: ['spam'],
    createdAt: daysAgo(2),
    updatedAt: daysAgo(2),
    dueAt: null,
    comments: [
      {
        id: 'c-1021-1',
        authorId: currentAgentId,
        authorType: 'note',
        content: 'Auto-generated promotional email — no genuine request. Marked as spam and closing.',
        createdAt: daysAgo(2)
      }
    ]
  },
  {
    id: 't-1022',
    number: 1022,
    subject: 'Timezone shown incorrectly in reports',
    description: 'Report timestamps appear in UTC instead of the workspace timezone.',
    requesterId: 'r-1',
    status: 'open',
    priority: 'medium',
    type: 'problem',
    channel: 'web',
    assigneeId: currentAgentId,
    tags: ['bug', 'reports', 'timezone'],
    createdAt: hoursAgo(14),
    updatedAt: hoursAgo(13),
    dueAt: daysFromNow(2),
    comments: [
      {
        id: 'c-1022-1',
        authorId: currentAgentId,
        authorType: 'agent',
        content:
          'Thanks for flagging this. I can see the report timestamps are rendering in UTC rather than your workspace time zone — which zone is your workspace set to?',
        createdAt: hoursAgo(13.5)
      },
      {
        id: 'c-1022-2',
        authorId: 'r-1',
        authorType: 'requester',
        content:
          'We’re on America/Sao_Paulo (UTC−3). The “Created” column shows about three hours ahead of local time.',
        createdAt: hoursAgo(13.2)
      },
      {
        id: 'c-1022-3',
        authorId: currentAgentId,
        authorType: 'note',
        content:
          'Reproduced — the reports date formatter isn’t applying the workspace time zone. Logged for the reporting team.',
        createdAt: hoursAgo(13)
      }
    ]
  }
]

const Inbox02Page = () => {
  return (
    <Inbox02
      tickets={tickets}
      requesters={requesters}
      agents={agents}
      currentAgentId={currentAgentId}
      knownTags={knownTags}
    />
  )
}

export default Inbox02Page
