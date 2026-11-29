// Component Imports
import Inbox03 from '@/components/shadcn-studio/blocks/inbox-app-03/inbox-app-03'

// Type Imports
import type { NotificationItem, Person, Team } from '@/components/shadcn-studio/blocks/inbox-app-03/inbox-app-03'

const avatar = (n: number) => `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${n}.png`

const now = Date.now()
const minutesAgo = (m: number) => new Date(now - m * 60_000).toISOString()
const hoursAgo = (h: number) => minutesAgo(h * 60)
const daysAgo = (d: number) => hoursAgo(d * 24)

const people: Person[] = [
  { id: 'you', name: 'You', avatar: avatar(1) },
  { id: 'p-alex', name: 'Alex Turner', avatar: avatar(2) },
  { id: 'p-emma', name: 'Emma Wilson', avatar: avatar(13) },
  { id: 'p-james', name: 'James Kim', avatar: avatar(12) },
  { id: 'p-raj', name: 'Raj Patel', avatar: avatar(9) },
  { id: 'p-sofia', name: 'Sofia Chen', avatar: avatar(20) },
  { id: 'p-aisha', name: 'Aisha Patel', avatar: avatar(5) }
]

const teams: Team[] = [
  { id: 'team-eng', name: 'Engineering' },
  { id: 'team-mkt', name: 'Marketing' },
  { id: 'team-des', name: 'Design' }
]

const knownLabels = [
  'Bug',
  'Feature',
  'Auth',
  'Performance',
  'UX',
  'Infrastructure',
  'Design System',
  'Marketing',
  'Content',
  'Mobile'
]

const notifications: NotificationItem[] = [
  {
    id: 'n-1',
    kind: 'issue',
    actorId: 'p-emma',
    triggerText: 'Emma Wilson replied to your comment',
    read: true,
    starred: true,
    snoozed: false,
    archived: false,
    createdAt: daysAgo(90),
    issue: {
      id: 'i-eng-1',
      identifier: 'ENG-1',
      title: 'Fix login redirect bug after OAuth',
      description:
        'After OAuth login, users are redirected to /dashboard instead of their intended destination. Need to preserve the original URL through the auth flow.',
      status: 'done',
      priority: 'high',
      teamId: 'team-eng',
      projectName: 'Authentication Revamp',
      labels: ['Bug', 'Auth'],
      subIssues: [
        { id: 'sub-eng-1a', identifier: 'ENG-1a', title: 'Trace middleware callback', status: 'done' },
        { id: 'sub-eng-1b', identifier: 'ENG-1b', title: 'Write regression test', status: 'done' }
      ],
      subscriberIds: ['you', 'p-emma', 'p-raj'],
      activity: [
        { kind: 'event', id: 'a-1-1', actorId: 'p-alex', text: 'created the issue', timestamp: daysAgo(90) },
        {
          kind: 'comment',
          id: 'a-1-2',
          authorId: 'p-emma',
          body: 'I traced it to the callback URL not being preserved in the middleware. Will patch today.',
          timestamp: daysAgo(89.8)
        },
        {
          kind: 'event',
          id: 'a-1-3',
          actorId: 'p-emma',
          text: 'changed status to In Progress',
          timestamp: daysAgo(89.7)
        },
        {
          kind: 'comment',
          id: 'a-1-4',
          authorId: 'p-raj',
          body: 'Can we add a regression test? This broke in prod last quarter.',
          timestamp: daysAgo(89.5)
        },
        {
          kind: 'comment',
          id: 'a-1-5',
          authorId: 'p-emma',
          body: 'Good idea — adding a regression test alongside the fix now.',
          timestamp: daysAgo(89.4),
          parentId: 'a-1-4'
        }
      ]
    }
  },
  {
    id: 'n-2',
    kind: 'issue',
    actorId: 'p-james',
    triggerText: 'James Kim commented on this issue',
    read: false,
    starred: false,
    snoozed: false,
    archived: false,
    createdAt: daysAgo(90),
    issue: {
      id: 'i-eng-6',
      identifier: 'ENG-6',
      title: 'Fix CORS issue blocking production API deploys',
      description:
        'Preflight requests are failing for the /api/v2 routes in production, blocking the release pipeline.',
      status: 'todo',
      priority: 'urgent',
      teamId: 'team-eng',
      projectName: 'Q3 Sprint',
      labels: ['Bug', 'Infrastructure'],
      subIssues: [],
      subscriberIds: ['you', 'p-james'],
      activity: [
        { kind: 'event', id: 'a-2-1', actorId: 'p-alex', text: 'created the issue', timestamp: daysAgo(90) },
        {
          kind: 'comment',
          id: 'a-2-2',
          authorId: 'p-james',
          body: 'The preflight requests are failing for the /api/v2 routes — can you check the CORS headers?',
          timestamp: daysAgo(89.6)
        }
      ]
    }
  },
  {
    id: 'n-3',
    kind: 'issue',
    actorId: 'p-raj',
    triggerText: 'Raj Patel assigned this to you',
    read: false,
    starred: false,
    snoozed: false,
    archived: false,
    createdAt: daysAgo(90),
    issue: {
      id: 'i-eng-9',
      identifier: 'ENG-9',
      title: 'Implement dark mode for settings page',
      description:
        'The settings page still ships with a light-only layout — bring it in line with the rest of the dashboard.',
      status: 'todo',
      priority: 'medium',
      teamId: 'team-eng',
      projectName: 'Q3 Sprint',
      labels: ['UX'],
      subIssues: [],
      subscriberIds: ['you', 'p-raj'],
      activity: [
        { kind: 'event', id: 'a-3-1', actorId: 'p-raj', text: 'assigned this issue to you', timestamp: daysAgo(90) }
      ]
    }
  },
  {
    id: 'n-4',
    kind: 'issue',
    actorId: 'p-sofia',
    triggerText: 'Sofia Chen replied to your comment',
    read: false,
    starred: false,
    snoozed: false,
    archived: false,
    createdAt: daysAgo(90),
    issue: {
      id: 'i-mkt-7',
      identifier: 'MKT-7',
      title: 'Partner integration landing page',
      description: 'New landing page introducing our top three integration partners ahead of the Q3 campaign launch.',
      status: 'todo',
      priority: 'medium',
      teamId: 'team-mkt',
      projectName: 'Marketing Campaign',
      labels: ['Marketing', 'Content'],
      subIssues: [],
      subscriberIds: ['you', 'p-sofia'],
      activity: [
        { kind: 'event', id: 'a-4-1', actorId: 'p-alex', text: 'created the issue', timestamp: daysAgo(90) },
        {
          kind: 'comment',
          id: 'a-4-2',
          authorId: 'you',
          body: 'Can we get this in front of legal before Friday?',
          timestamp: daysAgo(89.6)
        },
        {
          kind: 'comment',
          id: 'a-4-3',
          authorId: 'p-sofia',
          body: 'Yes, sending it over today.',
          timestamp: daysAgo(89.5),
          parentId: 'a-4-2'
        }
      ]
    }
  },
  {
    id: 'n-5',
    kind: 'project',
    actorId: 'p-emma',
    triggerText: 'Emma Wilson added you to Authentication Revamp',
    read: false,
    starred: false,
    snoozed: false,
    archived: false,
    createdAt: daysAgo(60),
    project: {
      id: 'proj-auth-revamp',
      slug: 'authentication-revamp',
      name: 'Authentication Revamp',
      summary: 'Overhaul the login & OAuth flow across web and mobile, including SSO and passkey support.',
      status: 'completed',
      teamId: 'team-eng'
    }
  },
  {
    id: 'n-6',
    kind: 'issue',
    actorId: 'p-emma',
    triggerText: 'Emma Wilson replied to your comment',
    read: false,
    starred: false,
    snoozed: false,
    archived: false,
    createdAt: daysAgo(90),
    issue: {
      id: 'i-eng-4',
      identifier: 'ENG-4',
      title: 'Add OAuth2 Google login',
      description: 'Add Google as a login provider behind the new auth-v2 flag.',
      status: 'done',
      priority: 'high',
      teamId: 'team-eng',
      projectName: 'Authentication Revamp',
      labels: ['Auth', 'Feature'],
      subIssues: [],
      subscriberIds: ['you', 'p-emma'],
      activity: [
        {
          kind: 'comment',
          id: 'a-6-1',
          authorId: 'p-emma',
          body: 'Google login is live behind the auth-v2 flag now.',
          timestamp: daysAgo(89.9)
        }
      ]
    }
  },
  {
    id: 'n-7',
    kind: 'issue',
    actorId: 'p-aisha',
    triggerText: 'Aisha Patel commented on this issue',
    read: false,
    starred: false,
    snoozed: false,
    archived: false,
    createdAt: daysAgo(90),
    issue: {
      id: 'i-des-4',
      identifier: 'DES-4',
      title: 'Mobile navigation redesign',
      description: 'Refresh the bottom navigation to match the new design system spacing and iconography.',
      status: 'in-review',
      priority: 'medium',
      teamId: 'team-des',
      projectName: 'UI Redesign',
      labels: ['Design System', 'Mobile'],
      subIssues: [],
      subscriberIds: ['you', 'p-aisha'],
      activity: [
        {
          kind: 'comment',
          id: 'a-7-1',
          authorId: 'p-aisha',
          body: 'Updated the bottom nav spacing per the latest Figma.',
          timestamp: daysAgo(89.8)
        }
      ]
    }
  },
  {
    id: 'n-8',
    kind: 'issue',
    actorId: 'p-emma',
    triggerText: 'Emma Wilson assigned this to you',
    read: false,
    starred: true,
    snoozed: false,
    archived: false,
    createdAt: daysAgo(90),
    issue: {
      id: 'i-eng-15',
      identifier: 'ENG-15',
      title: 'Set up OpenTelemetry tracing across services',
      description:
        'Instrument the API and worker services with OpenTelemetry so latency issues are easier to trace end to end.',
      status: 'in-progress',
      priority: 'high',
      teamId: 'team-eng',
      projectName: 'Q3 Sprint',
      labels: ['Infrastructure', 'Performance'],
      subIssues: [],
      subscriberIds: ['you', 'p-emma'],
      activity: [
        { kind: 'event', id: 'a-8-1', actorId: 'p-emma', text: 'assigned this issue to you', timestamp: daysAgo(90) }
      ]
    }
  },
  {
    id: 'n-9',
    kind: 'issue',
    actorId: 'p-james',
    triggerText: 'James Kim replied to your comment',
    read: false,
    starred: false,
    snoozed: false,
    archived: false,
    createdAt: daysAgo(90),
    issue: {
      id: 'i-mkt-6',
      identifier: 'MKT-6',
      title: 'Product explainer video script',
      description: 'Draft the 60-second explainer script for the homepage hero video.',
      status: 'in-review',
      priority: 'low',
      teamId: 'team-mkt',
      projectName: 'Marketing Campaign',
      labels: ['Marketing', 'Content'],
      subIssues: [],
      subscriberIds: ['you', 'p-james'],
      activity: [
        {
          kind: 'comment',
          id: 'a-9-1',
          authorId: 'you',
          body: 'First draft looks great, tightening the intro.',
          timestamp: daysAgo(89.7)
        },
        {
          kind: 'comment',
          id: 'a-9-2',
          authorId: 'p-james',
          body: 'Updated, take a look.',
          timestamp: daysAgo(89.5),
          parentId: 'a-9-1'
        }
      ]
    }
  },
  {
    id: 'n-10',
    kind: 'issue',
    actorId: 'p-raj',
    triggerText: 'Raj Patel commented on this issue',
    read: false,
    starred: false,
    snoozed: false,
    archived: false,
    createdAt: daysAgo(90),
    issue: {
      id: 'i-eng-5',
      identifier: 'ENG-5',
      title: 'Refactor payment service to use adapter pattern',
      description: 'Split the Stripe and PayPal logic behind a common payment-provider interface.',
      status: 'in-review',
      priority: 'medium',
      teamId: 'team-eng',
      projectName: 'Q3 Sprint',
      labels: ['Infrastructure'],
      subIssues: [],
      subscriberIds: ['you', 'p-raj'],
      activity: [
        {
          kind: 'comment',
          id: 'a-10-1',
          authorId: 'p-raj',
          body: 'Split the Stripe/PayPal logic behind a common interface, ready for review.',
          timestamp: daysAgo(89.9)
        }
      ]
    }
  }
]

const Inbox03Page = () => {
  return <Inbox03 notifications={notifications} people={people} teams={teams} knownLabels={knownLabels} />
}

export default Inbox03Page
