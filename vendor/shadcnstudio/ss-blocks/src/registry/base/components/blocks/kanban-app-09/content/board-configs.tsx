export type StageTone = 'neutral' | 'info' | 'purple' | 'warning' | 'success' | 'danger'

export interface SprintColumn {
  id: string
  title: string
  tone: StageTone
}

export interface SprintMember {
  id: string
  name: string
  avatar: string
  initials: string
}

const avatarBaseUrl = 'https://cdn.shadcnstudio.com/ss-assets/avatar'

export const sprintMembers: SprintMember[] = [
  { id: 'farah-noor', name: 'Farah Noor', avatar: `${avatarBaseUrl}/avatar-81.png`, initials: 'FN' },
  { id: 'diego-alves', name: 'Diego Alves', avatar: `${avatarBaseUrl}/avatar-74.png`, initials: 'DA' },
  { id: 'lena-vogt', name: 'Lena Vogt', avatar: `${avatarBaseUrl}/avatar-84.png`, initials: 'LV' },
  { id: 'sam-okafor', name: 'Sam Okafor', avatar: `${avatarBaseUrl}/avatar-77.png`, initials: 'SO' },
  { id: 'priya-anand', name: 'Priya Anand', avatar: `${avatarBaseUrl}/avatar-82.png`, initials: 'PA' }
]

export type TagTone = StageTone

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

export const progressTones: Record<StageTone, string> = {
  neutral: '[&_[data-slot=progress-indicator]]:bg-zinc-500',
  info: '[&_[data-slot=progress-indicator]]:bg-blue-500',
  purple: '[&_[data-slot=progress-indicator]]:bg-violet-500',
  success: '[&_[data-slot=progress-indicator]]:bg-green-500',
  warning: '[&_[data-slot=progress-indicator]]:bg-amber-500',
  danger: '[&_[data-slot=progress-indicator]]:bg-destructive'
}

export interface SprintCardData {
  id: string
  identifier: string
  title: string
  points: number
  assigneeId: string
  columnId: string
  blocked?: boolean
}

export const sprintColumns: SprintColumn[] = [
  { id: 'committed', title: 'Committed', tone: 'neutral' },
  { id: 'building', title: 'Building', tone: 'info' },
  { id: 'verifying', title: 'Verifying', tone: 'purple' },
  { id: 'accepted', title: 'Accepted', tone: 'success' }
]

const member = (index: number) => sprintMembers[index].id

type CardRow = [string, string, number, number, string, boolean?]

const cardRows: CardRow[] = [
  ['IOS-214', 'Fix biometric login crash on iOS 18', 5, 0, 'committed'],
  ['AND-188', 'Migrate push token refresh to FCM v2', 8, 1, 'committed'],
  ['AND-190', 'Offline mode for saved itineraries', 5, 1, 'committed', true],
  ['QA-102', 'Automate regression suite for checkout', 3, 2, 'committed'],

  ['IOS-217', 'Widget crash on iPad multitasking', 5, 0, 'building'],
  ['AND-192', 'Battery drain from background sync', 8, 1, 'building', true],
  ['IOS-219', 'Dark mode contrast fixes', 3, 0, 'building'],
  ['AND-195', 'Deep link handling for referral codes', 3, 1, 'building'],
  ['QA-104', 'Crash-free rate dashboard integration', 3, 2, 'building'],

  ['IOS-210', 'App Store screenshots refresh', 2, 4, 'verifying'],
  ['AND-185', 'Play Store pre-launch report fixes', 5, 3, 'verifying'],

  ['IOS-205', 'Face ID re-auth flow', 5, 0, 'accepted'],
  ['AND-180', 'In-app update prompts', 3, 1, 'accepted'],
  ['QA-098', 'Beta cohort crash triage', 2, 2, 'accepted']
]

const toCard = (row: CardRow, id: string): SprintCardData => {
  const [identifier, title, points, assigneeIndex, columnId, blocked] = row

  return { id, identifier, title, points, assigneeId: member(assigneeIndex), columnId, blocked }
}

export const sprintCards: SprintCardData[] = cardRows.map((row, index) => toCard(row, `sprint_${index + 1}`))

export const sumPoints = (cards: SprintCardData[]) => cards.reduce((total, card) => total + card.points, 0)
