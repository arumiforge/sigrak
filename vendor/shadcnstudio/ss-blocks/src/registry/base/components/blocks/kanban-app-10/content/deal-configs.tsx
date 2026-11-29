export type DealSource = 'inbound' | 'outbound' | 'referral' | 'partner'

export const dealSourceOptions: { value: DealSource; label: string }[] = [
  { value: 'inbound', label: 'Inbound' },
  { value: 'outbound', label: 'Outbound' },
  { value: 'referral', label: 'Referral' },
  { value: 'partner', label: 'Partner' }
]

export const dealSourceLabels = Object.fromEntries(
  dealSourceOptions.map(option => [option.value, option.label])
) as Record<DealSource, string>

export type DealOutcome = 'open' | 'won' | 'lost'

export const dealOutcomeOptions: { value: DealOutcome; label: string }[] = [
  { value: 'open', label: 'Open' },
  { value: 'won', label: 'Won' },
  { value: 'lost', label: 'Lost' }
]

export const dealOutcomeLabels = Object.fromEntries(
  dealOutcomeOptions.map(option => [option.value, option.label])
) as Record<DealOutcome, string>

export type DealOutcomeFilter = 'all' | DealOutcome

export type BadgeTone = 'neutral' | 'info' | 'purple' | 'success' | 'warning' | 'danger'

export const badgeTones: Record<BadgeTone, string> = {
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

export const cardTones: Record<BadgeTone, string> = {
  neutral: 'bg-zinc-600/5 ring-zinc-600/25 dark:bg-zinc-400/5 dark:ring-zinc-400/25',
  info: 'bg-blue-600/5 ring-blue-600/25 dark:bg-blue-400/5 dark:ring-blue-400/25',
  purple: 'bg-violet-600/5 ring-violet-600/25 dark:bg-violet-400/5 dark:ring-violet-400/25',
  success: 'bg-green-600/5 ring-green-600/25 dark:bg-green-400/5 dark:ring-green-400/25',
  warning: 'bg-amber-600/5 ring-amber-600/25 dark:bg-amber-400/5 dark:ring-amber-400/25',
  danger: 'bg-destructive/5 ring-destructive/25'
}

export const ringTones: Record<BadgeTone, string> = {
  neutral: 'ring-zinc-600/25 dark:ring-zinc-400/25',
  info: 'ring-blue-600/25 dark:ring-blue-400/25',
  purple: 'ring-violet-600/25 dark:ring-violet-400/25',
  success: 'ring-green-600/25 dark:ring-green-400/25',
  warning: 'ring-amber-600/25 dark:ring-amber-400/25',
  danger: 'ring-destructive/25'
}

export const toneLabels: Record<BadgeTone, string> = {
  neutral: 'Neutral',
  info: 'Blue',
  purple: 'Purple',
  success: 'Green',
  warning: 'Amber',
  danger: 'Destructive'
}

export const formatCompactCurrency = (value: number): string => {
  const abs = Math.abs(value)
  const sign = value < 0 ? '-' : ''

  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`
  if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(1).replace(/\.0$/, '')}K`

  return `${sign}$${abs}`
}

export const formatDate = (value: string): string =>
  new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export interface DealPerson {
  name: string
  avatar?: string
}

export interface DealCompany {
  name: string
  logo?: string
}

const avatarBaseUrl = 'https://cdn.shadcnstudio.com/ss-assets/avatar'
const logoBaseUrl = 'https://cdn.shadcnstudio.com/ss-assets/brand-logo'

export const dealOwners: DealPerson[] = [
  { name: 'Alex Morgan', avatar: `${avatarBaseUrl}/avatar-74.png` },
  { name: 'Jamie Chen', avatar: `${avatarBaseUrl}/avatar-76.png` },
  { name: 'Riley Patel', avatar: `${avatarBaseUrl}/avatar-80.png` },
  { name: 'Sam Rivera', avatar: `${avatarBaseUrl}/avatar-77.png` },
  { name: 'Priya Raghunathan', avatar: `${avatarBaseUrl}/avatar-81.png` },
  { name: 'Dana Okonkwo', avatar: `${avatarBaseUrl}/avatar-82.png` }
]

export const dealContacts: DealPerson[] = [
  { name: 'Henry Ford', avatar: `${avatarBaseUrl}/avatar-78.png` },
  { name: 'Elena Vasquez', avatar: `${avatarBaseUrl}/avatar-84.png` },
  { name: 'Noah Feldman', avatar: `${avatarBaseUrl}/avatar-79.png` },
  { name: 'Tobias Lindqvist', avatar: `${avatarBaseUrl}/avatar-83.png` },
  { name: 'Grace Park', avatar: `${avatarBaseUrl}/avatar-85.png` },
  { name: 'Carla Diaz', avatar: `${avatarBaseUrl}/avatar-86.png` }
]

export const dealCompanies: DealCompany[] = [
  { name: 'Airbnb', logo: `${logoBaseUrl}/airbnb-icon-circle.png` },
  { name: 'Anthropic', logo: `${logoBaseUrl}/claude-icon.png` },
  { name: 'Figma', logo: `${logoBaseUrl}/figma-icon.png` },
  { name: 'Notion', logo: `${logoBaseUrl}/notion-icon.png` },
  { name: 'Google', logo: `${logoBaseUrl}/google-icon.png` },
  { name: 'Meta', logo: `${logoBaseUrl}/meta-icon.png` },
  { name: 'Microsoft', logo: `${logoBaseUrl}/microsoft-icon.png` },
  { name: 'Amazon', logo: `${logoBaseUrl}/amazon-logo.png` },
  { name: 'GitHub', logo: `${logoBaseUrl}/github-icon.png` },
  { name: 'Dropbox', logo: `${logoBaseUrl}/dropbox-icon-circle.png` }
]

export interface Deal {
  id: string
  name: string
  amount?: number
  closeDate?: string
  companyName?: string
  companyLogo?: string
  contactName?: string
  contactAvatar?: string
  ownerName?: string
  ownerAvatar?: string
  source?: DealSource
  outcome?: DealOutcome
  status: string
}

export interface KanbanStageData {
  id: string
  title: string
  tone: BadgeTone
}

export interface KanbanAppData {
  stages: KanbanStageData[]
  deals: Deal[]
}

export const matchesDealFilters = (
  deal: Deal,
  sourceFilter: Set<DealSource>,
  outcomeFilter: DealOutcomeFilter
): boolean => {
  if (sourceFilter.size > 0 && (!deal.source || !sourceFilter.has(deal.source))) return false
  if (outcomeFilter !== 'all' && (deal.outcome ?? 'open') !== outcomeFilter) return false

  return true
}
