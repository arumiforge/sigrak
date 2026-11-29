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
    'bg-amber-600/10 text-amber-600 border-amber-600/30 dark:bg-amber-400/10 dark:text-amber-400 dark:border-amber-400/30',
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
  neutral: 'bg-zinc-600 dark:bg-zinc-400',
  info: 'bg-blue-600 dark:bg-blue-400',
  purple: 'bg-violet-600 dark:bg-violet-400',
  success: 'bg-green-600 dark:bg-green-400',
  warning: 'bg-amber-600 dark:bg-amber-400',
  danger: 'bg-destructive',
  cyan: 'bg-sky-600 dark:bg-sky-400'
}

export type DealTag = 'inbound' | 'partner' | 'expansion' | 'strategic' | 'discovery' | 'exec' | 'legal' | 'pilot'

export const tagOptions: { value: DealTag; label: string }[] = [
  { value: 'inbound', label: 'Inbound' },
  { value: 'partner', label: 'Partner' },
  { value: 'expansion', label: 'Expansion' },
  { value: 'strategic', label: 'Strategic' },
  { value: 'discovery', label: 'Discovery' },
  { value: 'exec', label: 'Exec' },
  { value: 'legal', label: 'Legal' },
  { value: 'pilot', label: 'Pilot' }
]

export const tagMeta: Record<DealTag, { label: string; className: string }> = {
  inbound: {
    label: 'Inbound',
    className: 'bg-violet-600/10 text-violet-600 dark:bg-violet-400/10 dark:text-violet-400'
  },
  partner: { label: 'Partner', className: 'bg-zinc-600/10 text-zinc-600 dark:bg-zinc-400/10 dark:text-zinc-400' },
  expansion: {
    label: 'Expansion',
    className: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'
  },
  strategic: {
    label: 'Strategic',
    className: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400'
  },
  discovery: { label: 'Discovery', className: 'bg-blue-600/10 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400' },
  exec: { label: 'Exec', className: 'bg-orange-600/10 text-orange-600 dark:bg-orange-400/10 dark:text-orange-400' },
  legal: { label: 'Legal', className: 'bg-destructive/10 text-destructive' },
  pilot: { label: 'Pilot', className: 'bg-sky-600/10 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400' }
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

export interface PipelineOwner {
  name: string
  avatar?: string
}

const avatarBaseUrl = 'https://cdn.shadcnstudio.com/ss-assets/avatar'
const logoBaseUrl = 'https://cdn.shadcnstudio.com/ss-assets/brand-logo'

export const pipelineOwners: PipelineOwner[] = [
  { name: 'Mara Bell', avatar: `${avatarBaseUrl}/avatar-76.png` },
  { name: 'Lina Ortiz', avatar: `${avatarBaseUrl}/avatar-80.png` },
  { name: 'Theo Grant', avatar: `${avatarBaseUrl}/avatar-90.png` },
  { name: 'Jonas Park', avatar: `${avatarBaseUrl}/avatar-93.png` }
]

export interface PipelineCompany {
  name: string
  logo?: string
}

export const pipelineCompanies: PipelineCompany[] = [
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

export interface PipelineDeal {
  id: string
  name: string
  companyLogo?: string
  tag: DealTag
  amount?: number
  description?: string
  nextStep?: string
  nextStepDate?: string
  ownerName?: string
  ownerAvatar?: string
  rating?: number
  attachments?: number
  checklist?: number
  comments?: number
  dueLabel?: string
  stage: string
}

export interface KanbanStageData {
  id: string
  title: string
  tone: BadgeTone
}

export interface KanbanAppData {
  stages: KanbanStageData[]
  deals: PipelineDeal[]
}
