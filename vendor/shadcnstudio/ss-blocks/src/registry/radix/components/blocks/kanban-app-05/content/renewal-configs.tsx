export type BadgeTone = 'neutral' | 'info' | 'purple' | 'success' | 'warning' | 'danger' | 'cyan'

export const badgeTones: Record<BadgeTone, string> = {
  neutral:
    'bg-zinc-600/10 text-zinc-600 border-zinc-600/30 dark:bg-zinc-400/10 dark:text-zinc-400 dark:border-zinc-400/30',

  info: 'bg-blue-600/10 text-blue-600 border-blue-600/30 dark:bg-blue-400/10 dark:text-blue-400 dark:border-blue-400/30',

  purple:
    'bg-violet-600/10 text-violet-600 border-violet-600/30 dark:bg-violet-400/10 dark:text-violet-400 dark:border-violet-400/30',

  success:
    'bg-green-600/10 text-green-600 border-green-600/30 dark:bg-green-400/10 dark:text-green-400 dark:border-green-400/30',

  warning:
    'bg-orange-600/10 text-orange-600 border-orange-600/30 dark:bg-orange-400/10 dark:text-orange-400 dark:border-orange-400/30',

  danger: 'bg-destructive/10 text-destructive border-destructive/30',

  cyan: 'bg-sky-600/10 text-sky-600 border-sky-600/30 dark:bg-sky-400/10 dark:text-sky-400 dark:border-sky-400/30'
}

export const toneLabels: Record<BadgeTone, string> = {
  neutral: 'Neutral',
  info: 'Blue',
  purple: 'Purple',
  success: 'Green',
  warning: 'Amber',
  danger: 'Destructive',
  cyan: 'Sky'
}

export const dotTones: Record<BadgeTone, string> = {
  neutral: 'bg-slate-600 dark:bg-slate-400',
  info: 'bg-blue-600 dark:bg-blue-400',
  purple: 'bg-violet-600 dark:bg-violet-400',
  success: 'bg-green-600 dark:bg-green-400',
  warning: 'bg-amber-600 dark:bg-amber-400',
  danger: 'bg-destructive',
  cyan: 'bg-sky-600 dark:bg-sky-400'
}

export const headerGradients: Record<BadgeTone, string> = {
  neutral:
    'bg-gradient-to-r from-slate-600/15 via-slate-600/5 to-transparent dark:from-slate-400/15 dark:via-slate-400/5',
  info: 'bg-gradient-to-r from-blue-600/15 via-blue-600/5 to-transparent dark:from-blue-400/15 dark:via-blue-400/5',
  purple:
    'bg-gradient-to-r from-violet-600/15 via-violet-600/5 to-transparent dark:from-violet-400/15 dark:via-violet-400/5',
  success:
    'bg-gradient-to-r from-green-600/15 via-green-600/5 to-transparent dark:from-green-400/15 dark:via-green-400/5',
  warning:
    'bg-gradient-to-r from-amber-600/15 via-amber-600/5 to-transparent dark:from-amber-400/15 dark:via-amber-400/5',
  danger: 'bg-gradient-to-r from-destructive/15 via-destructive/5 to-transparent',
  cyan: 'bg-gradient-to-r from-sky-600/15 via-sky-600/5 to-transparent dark:from-sky-400/15 dark:via-sky-400/5'
}

export type RenewalStatus = 'clear' | 'warning' | 'critical'

export const renewalStatusOptions: { value: RenewalStatus; label: string }[] = [
  { value: 'clear', label: 'Clear' },
  { value: 'warning', label: 'Warning' },
  { value: 'critical', label: 'Critical' }
]

export const renewalStatusMeta: Record<RenewalStatus, { label: string; className: string; dot: string }> = {
  clear: {
    label: 'Clear',
    className: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
    dot: 'bg-green-600 dark:bg-green-400'
  },
  warning: {
    label: 'Warning',
    className: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
    dot: 'bg-amber-600 dark:bg-amber-400'
  },
  critical: {
    label: 'Critical',
    className: 'bg-destructive/10 text-destructive',
    dot: 'bg-destructive'
  }
}

export const healthBarColor = (health: number): string => {
  if (health >= 70) return 'bg-green-600 dark:bg-green-400'
  if (health >= 40) return 'bg-amber-600 dark:bg-amber-400'

  return 'bg-destructive'
}

export const formatCompactCurrency = (value: number): string => {
  const abs = Math.abs(value)
  const sign = value < 0 ? '-' : ''

  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`
  if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(1).replace(/\.0$/, '')}K`

  return `${sign}$${abs}`
}

export const formatDate = (value: string): string =>
  new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

export const daysLeft = (value: string, from: Date = new Date()): number =>
  Math.max(0, Math.ceil((new Date(value).getTime() - from.getTime()) / (1000 * 60 * 60 * 24)))

export interface RenewalOwner {
  name: string
  role: string
  avatar?: string
}

export interface RenewalCompany {
  name: string
  logo?: string
}

const avatarBaseUrl = 'https://cdn.shadcnstudio.com/ss-assets/avatar'
const logoBaseUrl = 'https://cdn.shadcnstudio.com/ss-assets/brand-logo'

export const renewalOwners: RenewalOwner[] = [
  { name: 'Ava Morgan', role: 'Strategic CSM', avatar: `${avatarBaseUrl}/avatar-87.png` },
  { name: 'Nora Singh', role: 'Renewals Lead', avatar: `${avatarBaseUrl}/avatar-91.png` },
  { name: 'Miles Chen', role: 'Global CSM', avatar: `${avatarBaseUrl}/avatar-88.png` },
  { name: 'Eli Ramos', role: 'Enterprise AM', avatar: `${avatarBaseUrl}/avatar-89.png` },
  { name: 'Priya Shah', role: 'Commercial CSM', avatar: `${avatarBaseUrl}/avatar-92.png` }
]

export const renewalCompanies: RenewalCompany[] = [
  { name: 'Google', logo: `${logoBaseUrl}/google-icon.png` },
  { name: 'Dropbox', logo: `${logoBaseUrl}/dropbox-icon-circle.png` },
  { name: 'Slack', logo: `${logoBaseUrl}/slack-icon.png` },
  { name: 'Anthropic', logo: `${logoBaseUrl}/claude-icon.png` },
  { name: 'GitHub', logo: `${logoBaseUrl}/github-icon.png` },
  { name: 'PayPal', logo: `${logoBaseUrl}/paypal-icon.png` },
  { name: 'Microsoft', logo: `${logoBaseUrl}/microsoft-icon.png` },
  { name: 'Airbnb', logo: `${logoBaseUrl}/airbnb-icon-circle.png` },
  { name: 'Netflix', logo: `${logoBaseUrl}/netflix-icon-circle.png` },
  { name: 'Adobe', logo: `${logoBaseUrl}/adobe-logo.png` },
  { name: 'Meta', logo: `${logoBaseUrl}/meta-icon.png` },
  { name: 'Figma', logo: `${logoBaseUrl}/figma-icon.png` }
]

export interface Renewal {
  id: string
  companyName: string
  companyLogo?: string
  arr?: number
  renewsDate?: string
  health?: number
  ownerName?: string
  ownerRole?: string
  ownerAvatar?: string
  status: RenewalStatus
  stage: string
}

export interface KanbanStageData {
  id: string
  title: string
  tone: BadgeTone
}

export interface KanbanAppData {
  stages: KanbanStageData[]
  renewals: Renewal[]
}

export type RenewalSortOption = 'arr-desc' | 'arr-asc' | 'health-desc' | 'health-asc' | 'renews-asc' | 'renews-desc'

export const sortOptionLabels: Record<RenewalSortOption, string> = {
  'arr-desc': 'ARR (high–low)',
  'arr-asc': 'ARR (low–high)',
  'health-desc': 'Health (high–low)',
  'health-asc': 'Health (low–high)',
  'renews-asc': 'Renews (soonest)',
  'renews-desc': 'Renews (latest)'
}

export const sortRenewals = (renewals: Renewal[], sortBy: RenewalSortOption | null): Renewal[] => {
  if (!sortBy) return renewals

  const sorted = [...renewals]

  sorted.sort((a, b) => {
    switch (sortBy) {
      case 'arr-desc':
        return (b.arr ?? 0) - (a.arr ?? 0)
      case 'arr-asc':
        return (a.arr ?? 0) - (b.arr ?? 0)
      case 'health-desc':
        return (b.health ?? 0) - (a.health ?? 0)
      case 'health-asc':
        return (a.health ?? 0) - (b.health ?? 0)
      case 'renews-asc':
        return new Date(a.renewsDate ?? 0).getTime() - new Date(b.renewsDate ?? 0).getTime()
      case 'renews-desc':
        return new Date(b.renewsDate ?? 0).getTime() - new Date(a.renewsDate ?? 0).getTime()
      default:
        return 0
    }
  })

  return sorted
}

export const matchesRenewalFilters = (renewal: Renewal, statusFilter: Set<RenewalStatus>): boolean => {
  if (statusFilter.size > 0 && !statusFilter.has(renewal.status)) return false

  return true
}
