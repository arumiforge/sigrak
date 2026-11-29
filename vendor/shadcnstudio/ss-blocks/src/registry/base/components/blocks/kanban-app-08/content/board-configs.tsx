export type StageTone = 'neutral' | 'info' | 'purple' | 'warning' | 'success' | 'danger'

export interface WorkstreamColumn {
  id: string
  title: string
  tone: StageTone
}

export interface WorkstreamLane {
  id: string
  title: string
  ownerId: string
}

export interface WorkstreamMember {
  id: string
  name: string
  avatar: string
  initials: string
}

const avatarBaseUrl = 'https://cdn.shadcnstudio.com/ss-assets/avatar'

export const workstreamMembers: WorkstreamMember[] = [
  { id: 'alex-morgan', name: 'Alex Morgan', avatar: `${avatarBaseUrl}/avatar-74.png`, initials: 'AM' },
  { id: 'jamie-chen', name: 'Jamie Chen', avatar: `${avatarBaseUrl}/avatar-76.png`, initials: 'JC' },
  { id: 'riley-patel', name: 'Riley Patel', avatar: `${avatarBaseUrl}/avatar-80.png`, initials: 'RP' },
  { id: 'sam-rivera', name: 'Sam Rivera', avatar: `${avatarBaseUrl}/avatar-77.png`, initials: 'SR' },
  { id: 'priya-raghunathan', name: 'Priya Raghunathan', avatar: `${avatarBaseUrl}/avatar-81.png`, initials: 'PR' }
]

export type TagTone = 'neutral' | 'info' | 'purple' | 'warning' | 'success' | 'danger'

export const tagTones: Record<TagTone, string> = {
  neutral:
    'bg-zinc-600/10 text-zinc-600 border-zinc-600/30 dark:bg-zinc-400/10 dark:text-zinc-400 dark:border-zinc-400/30',
  info: 'bg-blue-600/10 text-blue-600 border-blue-600/30 dark:bg-blue-400/10 dark:text-blue-400 dark:border-blue-400/30',
  purple:
    'bg-violet-600/10 text-violet-600 border-violet-600/30 dark:bg-violet-400/10 dark:text-violet-400 dark:border-violet-400/30',
  success:
    'bg-green-600/10 text-green-600 border-green-600/30 dark:bg-green-400/10 dark:text-green-400 dark:border-green-400/30',
  warning:
    'bg-amber-600/10 text-amber-600 border-amber-600/30 dark:bg-amber-400/10 dark:text-amber-400 dark:border-amber-400/30',
  danger: 'bg-destructive/10 text-destructive border-destructive/30'
}

export const stageDotTones: Record<StageTone, string> = {
  neutral: 'bg-zinc-600 dark:bg-zinc-400',
  info: 'bg-blue-600 dark:bg-blue-400',
  purple: 'bg-violet-600 dark:bg-violet-400',
  warning: 'bg-amber-600 dark:bg-amber-400',
  success: 'bg-green-600 dark:bg-green-400',
  danger: 'bg-destructive'
}

export const stageToneLabels: Record<StageTone, string> = {
  neutral: 'Neutral',
  info: 'Info',
  purple: 'Purple',
  warning: 'Warning',
  success: 'Success',
  danger: 'Danger'
}

export interface WorkstreamCard {
  id: string
  title: string
  tag: string
  tagTone: TagTone
  identifier: string
  points: number
  assigneeId: string
  laneId: string
  columnId: string
}

export const workstreamColumns: WorkstreamColumn[] = [
  { id: 'todo', title: 'To do', tone: 'neutral' },
  { id: 'in-progress', title: 'In progress', tone: 'info' },
  { id: 'in-review', title: 'In review', tone: 'purple' },
  { id: 'shipped', title: 'Shipped', tone: 'success' }
]

export const workstreamLanes: WorkstreamLane[] = [
  { id: 'growth-activation', title: 'Growth & Activation', ownerId: 'alex-morgan' },
  { id: 'core-product', title: 'Core Product Experience', ownerId: 'jamie-chen' },
  { id: 'developer-platform', title: 'Developer Platform', ownerId: 'riley-patel' }
]

const member = (index: number) => workstreamMembers[index].id

type CardRow = [string, string, TagTone, string, number, number, string, string]

const cardRows: CardRow[] = [
  ['Landing page A/B test', 'Experiment', 'info', 'GRW-101', 3, 0, 'growth-activation', 'todo'],
  ['Referral incentive redesign', 'Growth', 'purple', 'GRW-102', 5, 1, 'growth-activation', 'todo'],
  ['Onboarding checklist v2', 'Activation', 'success', 'GRW-103', 5, 2, 'growth-activation', 'in-progress'],
  ['Email drip sequence', 'Lifecycle', 'warning', 'GRW-104', 3, 0, 'growth-activation', 'in-progress'],
  ['Pricing page redesign', 'Growth', 'purple', 'GRW-105', 8, 1, 'growth-activation', 'in-review'],
  ['Signup flow simplification', 'Activation', 'success', 'GRW-106', 5, 2, 'growth-activation', 'shipped'],

  ['Bulk export improvements', 'Core', 'neutral', 'COR-201', 3, 3, 'core-product', 'todo'],
  ['Keyboard shortcuts', 'UX', 'info', 'COR-202', 2, 4, 'core-product', 'todo'],
  ['Advanced filters', 'Core', 'neutral', 'COR-203', 5, 3, 'core-product', 'in-progress'],
  ['Realtime collaboration cursors', 'Collaboration', 'purple', 'COR-204', 8, 1, 'core-product', 'in-progress'],
  ['Command palette', 'UX', 'info', 'COR-205', 5, 4, 'core-product', 'in-review'],
  ['Custom field templates', 'Core', 'neutral', 'COR-206', 6, 0, 'core-product', 'in-review'],
  ['Dark mode polish', 'UX', 'info', 'COR-207', 3, 2, 'core-product', 'shipped'],

  ['Public API rate limiting', 'Platform', 'warning', 'DEV-301', 5, 3, 'developer-platform', 'todo'],
  ['Webhook retry policy', 'Reliability', 'danger', 'DEV-302', 5, 4, 'developer-platform', 'in-progress'],
  ['SDK v2 migration guide', 'Docs', 'neutral', 'DEV-303', 3, 2, 'developer-platform', 'in-progress'],
  ['GraphQL schema versioning', 'Platform', 'warning', 'DEV-304', 8, 1, 'developer-platform', 'in-review'],
  ['CLI plugin marketplace', 'Platform', 'warning', 'DEV-305', 5, 0, 'developer-platform', 'shipped'],
  ['Audit log streaming', 'Reliability', 'danger', 'DEV-306', 5, 3, 'developer-platform', 'shipped']
]

const toCard = (row: CardRow, id: string): WorkstreamCard => {
  const [title, tag, tagTone, identifier, points, assigneeIndex, laneId, columnId] = row

  return { id, title, tag, tagTone, identifier, points, assigneeId: member(assigneeIndex), laneId, columnId }
}

export const workstreamCards: WorkstreamCard[] = cardRows.map((row, index) => toCard(row, `task_${index + 1}`))

export const containerId = (laneId: string, columnId: string) => `${laneId}::${columnId}`

export const parseContainerId = (id: string) => {
  const [laneId, columnId] = id.split('::')

  return { laneId, columnId }
}
