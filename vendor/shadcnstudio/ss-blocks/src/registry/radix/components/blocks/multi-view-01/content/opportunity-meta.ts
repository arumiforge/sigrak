// Type Imports
import type { OpportunityStage } from '@/components/shadcn-studio/blocks/multi-view-01/multi-view-01'

export const STAGE_META: Record<OpportunityStage, { label: string; className: string }> = {
  new: {
    label: 'New',
    className:
      'border-rose-400/50 bg-rose-600/10 text-rose-600 dark:b  order-rose-600/50 dark:bg-rose-400/10 dark:text-rose-400'
  },
  screening: {
    label: 'Screening',
    className:
      'border-violet-400/50 bg-violet-600/10 text-violet-600 dark:border-violet-600/50 dark:bg-violet-400/10 dark:text-violet-400'
  },
  meeting: {
    label: 'Meeting',
    className:
      'border-blue-400/50 bg-blue-600/10 text-blue-600 dark:border-blue-600/50 dark:bg-blue-400/10 dark:text-blue-400'
  },
  proposal: {
    label: 'Proposal',
    className:
      'border-emerald-400/50 bg-emerald-600/10 text-emerald-600 dark:border-emerald-600/50 dark:bg-emerald-400/10 dark:text-emerald-400'
  },
  customer: {
    label: 'Customer',
    className:
      'border-orange-400/50 bg-orange-600/10 text-orange-600 dark:border-orange-600/50 dark:bg-orange-400/10 dark:text-orange-400'
  }
}

export const STAGE_ORDER: OpportunityStage[] = ['new', 'screening', 'meeting', 'proposal', 'customer']

const CUSTOM_STAGE_TONES = [
  'border-cyan-400/50 bg-cyan-600/10 text-cyan-600 dark:border-cyan-600/50 dark:bg-cyan-400/10 dark:text-cyan-400',
  'border-fuchsia-400/50 bg-fuchsia-600/10 text-fuchsia-600 dark:border-fuchsia-600/50 dark:bg-fuchsia-400/10 dark:text-fuchsia-400',
  'border-lime-400/50 bg-lime-600/10 text-lime-600 dark:border-lime-600/50 dark:bg-lime-400/10 dark:text-lime-400',
  'border-sky-400/50 bg-sky-600/10 text-sky-600 dark:border-sky-600/50 dark:bg-sky-400/10 dark:text-sky-400'
] as const

export const stageToneFor = (seed: string) => {
  let total = 0

  for (let index = 0; index < seed.length; index++) total += seed.charCodeAt(index)

  return CUSTOM_STAGE_TONES[total % CUSTOM_STAGE_TONES.length]
}

export const formatCompactCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(value)

export const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

const NAME_TINTS = [
  'bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400',
  'bg-green-50 text-green-600 dark:bg-green-950 dark:text-green-400',
  'bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-400',
  'bg-orange-50 text-orange-600 dark:bg-orange-950 dark:text-orange-400',
  'bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400'
] as const

export const nameTintFor = (seed: string) => {
  let total = 0

  for (let index = 0; index < seed.length; index++) total += seed.charCodeAt(index)

  return NAME_TINTS[total % NAME_TINTS.length]
}

export const TODAY = new Date(2026, 8, 16)

export const MONTH_OPTIONS = Array.from({ length: 25 }, (_, index) => {
  const date = new Date(TODAY.getFullYear(), TODAY.getMonth() - 12 + index, 1)

  return { year: date.getFullYear(), month: date.getMonth() }
})

export const formatMonthLabel = (year: number, month: number) =>
  new Date(year, month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

export type DirectoryPerson = { id: string; name: string; avatar: string }
export type DirectoryCompany = { id: string; name: string; logo: string }

const AVATAR = (id: number) => `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${id}.png`

export const PEOPLE_DIRECTORY: DirectoryPerson[] = [
  { id: 'ada-lovelace', name: 'Ada Lovelace', avatar: AVATAR(1) },
  { id: 'brian-chen', name: 'Brian Chen', avatar: AVATAR(3) },
  { id: 'carla-diaz', name: 'Carla Diaz', avatar: AVATAR(5) },
  { id: 'david-kim', name: 'David Kim', avatar: AVATAR(6) },
  { id: 'elena-novak', name: 'Elena Novak', avatar: AVATAR(8) },
  { id: 'frank-obi', name: 'Frank Obi', avatar: AVATAR(1) },
  { id: 'grace-park', name: 'Grace Park', avatar: AVATAR(2) },
  { id: 'henry-ford', name: 'Henry Ford', avatar: AVATAR(5) },
  { id: 'isla-rossi', name: 'Isla Rossi', avatar: AVATAR(6) },
  { id: 'jack-ryan', name: 'Jack Ryan', avatar: AVATAR(7) },
  { id: 'kira-sato', name: 'Kira Sato', avatar: AVATAR(8) },
  { id: 'liam-walsh', name: 'Liam Walsh', avatar: AVATAR(1) }
]

export const COMPANY_DIRECTORY: DirectoryCompany[] = [
  { id: 'airbnb', name: 'Airbnb', logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/airbnb-icon-circle.png' },
  { id: 'anthropic', name: 'Anthropic', logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/claude-icon.png' },
  { id: 'stripe', name: 'Stripe', logo: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/footer-logo/stripe.png' },
  { id: 'figma', name: 'Figma', logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/figma-icon.png' },
  { id: 'notion', name: 'Notion', logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/notion-icon.png' },
  { id: 'google', name: 'Google', logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-icon.png' },
  { id: 'meta', name: 'Meta', logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/meta-icon.png' },
  { id: 'microsoft', name: 'Microsoft', logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/microsoft-icon.png' },
  { id: 'amazon', name: 'Amazon', logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/amazon-logo.png' },
  { id: 'apple', name: 'Apple', logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/apple-icon.png' },
  { id: 'github', name: 'GitHub', logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/github-icon.png' },
  { id: 'dropbox', name: 'Dropbox', logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/dropbox-icon-circle.png' }
]
