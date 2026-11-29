// Third-party Imports
import { z } from 'zod'

export const activityTypes = ['commits', 'pull-requests', 'reviews'] as const

export type ActivityType = (typeof activityTypes)[number]

export const activityLabels: Record<ActivityType, string> = {
  commits: 'Commits',
  'pull-requests': 'Pull requests',
  reviews: 'Reviews'
}

const activityNouns: Record<ActivityType, string> = {
  commits: 'commits',
  'pull-requests': 'pull requests',
  reviews: 'reviews'
}

export const heatmapYears = ['2026', '2025'] as const

export type HeatmapYear = (typeof heatmapYears)[number]

const referenceDate = Date.UTC(2026, 8, 30)
const dayMs = 86_400_000

export type HeatmapDay = {
  key: string
  date: number
  count: number
  level: 0 | 1 | 2 | 3 | 4
  future?: boolean
}

export type HeatmapData = {
  cells: (HeatmapDay | null)[]
  weekCount: number
  monthLabels: { label: string; week: number }[]
  noun: string
  total: number
  activeDays: number
  currentStreak: number
  longestStreak: number
  busiest: HeatmapDay | null
}

const hash = (value: number) => {
  let x = (value ^ 0x9e3779b9) >>> 0

  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b)
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35)

  return ((x ^ (x >>> 16)) >>> 0) / 4294967296
}

const levelScale: Record<ActivityType, number> = { commits: 8, 'pull-requests': 3, reviews: 4 }

const dayCount = (date: number, type: ActivityType, includePrivate: boolean) => {
  const day = new Date(date)
  const seed = day.getUTCFullYear() * 1000 + Math.floor((date - Date.UTC(day.getUTCFullYear(), 0, 1)) / dayMs)
  const weekend = day.getUTCDay() === 0 || day.getUTCDay() === 6
  const factor = weekend ? 0.3 : 1
  const commits = hash(seed * 11 + 2) < 0.62 * factor ? 1 + Math.floor(hash(seed * 13 + 5) ** 2 * 8) : 0
  const pullRequests = hash(seed * 17 + 3) < 0.24 * factor ? 1 + Math.floor(hash(seed * 19 + 7) * 3) : 0
  const reviews = hash(seed * 23 + 4) < 0.3 * factor ? 1 + Math.floor(hash(seed * 29 + 9) * 4) : 0
  const count = { commits, 'pull-requests': pullRequests, reviews }[type]

  if (includePrivate) return count

  return count - Math.round(count * 0.3 * hash(seed * 31 + 6) * 2)
}

export const formatDay = (date: number) =>
  new Date(date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC'
  })

export const dateKey = (date: number) => new Date(date).toISOString().slice(0, 10)

export const shiftDay = (key: string, days: number) => dateKey(Date.parse(key) + days * dayMs)

export const buildHeatmap = (year: HeatmapYear, type: ActivityType, includePrivate: boolean): HeatmapData => {
  const start = Date.UTC(Number(year), 0, 1)
  const end = Date.UTC(Number(year), 11, 31)
  const padding = new Date(start).getUTCDay()
  const cells: (HeatmapDay | null)[] = Array.from({ length: padding }, () => null)
  const days: HeatmapDay[] = []
  const monthLabels: { label: string; week: number }[] = []

  for (let date = start; date <= end; date += dayMs) {
    const index = cells.length
    const current = new Date(date)

    if (current.getUTCDate() <= 7 && current.getUTCDay() === 0 && index % 7 === 0) {
      monthLabels.push({
        label: current.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }),
        week: index / 7
      })
    }

    if (date > referenceDate) {
      cells.push({ key: dateKey(date), date, count: 0, level: 0, future: true })
      continue
    }

    const count = dayCount(date, type, includePrivate)

    const level: HeatmapDay['level'] =
      count === 0 ? 0 : (Math.min(4, Math.ceil((count / levelScale[type]) * 4)) as 1 | 2 | 3 | 4)

    const day = { key: dateKey(date), date, count, level }

    cells.push(day)
    days.push(day)
  }

  let longestStreak = 0
  let run = 0

  for (const day of days) {
    run = day.count > 0 ? run + 1 : 0
    longestStreak = Math.max(longestStreak, run)
  }

  let currentStreak = 0
  let cursor = days.length - 1

  if (cursor >= 0 && days[cursor].count === 0) cursor -= 1

  while (cursor >= 0 && days[cursor].count > 0) {
    currentStreak += 1
    cursor -= 1
  }

  const busiest = days.reduce<HeatmapDay | null>(
    (best, day) => (day.count > 0 && (!best || day.count > best.count) ? day : best),
    null
  )

  return {
    cells,
    weekCount: Math.ceil(cells.length / 7),
    monthLabels,
    noun: activityNouns[type],
    total: days.reduce((sum, day) => sum + day.count, 0),
    activeDays: days.filter(day => day.count > 0).length,
    currentStreak,
    longestStreak,
    busiest
  }
}

export const pronounOptions = ['she/her', 'he/him', 'they/them', 'Prefer not to say'] as const

export const timezoneOptions = [
  'Pacific Time (UTC-8)',
  'Eastern Time (UTC-5)',
  'London (UTC+0)',
  'Central Europe (UTC+1)',
  'India (UTC+5:30)',
  'Singapore (UTC+8)',
  'Tokyo (UTC+9)'
] as const

export const availabilityOptions = [
  { value: 'open', label: 'Open to collaborate', dot: 'bg-emerald-500' },
  { value: 'focused', label: 'Heads-down focus', dot: 'bg-amber-500' },
  { value: 'away', label: 'Away', dot: 'bg-muted-foreground' }
] as const

export const visibilityOptions = [
  { value: 'public', label: 'Public', description: 'Anyone with the link can view your profile and activity.' },
  { value: 'workspace', label: 'Workspace only', description: 'Only members of your workspaces can view it.' },
  { value: 'private', label: 'Private', description: 'Only you can see your profile. Hidden from search.' }
] as const

export const emailVisibilityOptions = [
  { value: 'everyone', label: 'Everyone' },
  { value: 'workspace', label: 'Workspace members' },
  { value: 'hidden', label: 'Hidden' }
] as const

export const digestOptions = [
  { value: 'off', label: 'Off' },
  { value: 'daily', label: 'Daily summary' },
  { value: 'weekly', label: 'Weekly summary' }
] as const

export const skillSuggestions = [
  'TypeScript',
  'React',
  'Next.js',
  'Node.js',
  'Tailwind CSS',
  'PostgreSQL',
  'Rust',
  'GraphQL'
]

export const fieldIds = {
  avatar: 'form-layout-13-avatar',
  headline: 'form-layout-13-headline',
  bio: 'form-layout-13-bio',
  skills: 'form-layout-13-skills',
  website: 'form-layout-13-website',
  pinned: 'form-layout-13-pinned',
  connect: 'form-layout-13-connect-github'
} as const

export const maxSkills = 8
export const maxPinned = 4
export const bioLimit = 160

const reservedUsernames = ['admin', 'root', 'support', 'atlas', 'devhub', 'noah']

export const isUsernameTaken = (username: string) => reservedUsernames.includes(username.trim().toLowerCase())

const isUrl = (value: string) => {
  try {
    const url = new URL(value)

    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

const handle = z
  .string()
  .trim()
  .max(39, 'Handle is too long')
  .regex(/^[A-Za-z0-9_-]*$/, 'Use letters, numbers, hyphens or underscores')

export const profileSchema = z.object({
  avatar: z.string(),
  firstName: z.string().trim().min(1, 'First name is required').max(40, 'Keep it under 40 characters'),
  lastName: z.string().trim().min(1, 'Last name is required').max(40, 'Keep it under 40 characters'),
  username: z
    .string()
    .trim()
    .regex(/^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/, 'Use 3–30 lowercase letters, numbers or hyphens'),
  headline: z.string().trim().max(80, 'Keep it under 80 characters'),
  bio: z.string().max(bioLimit, `Bio can be up to ${bioLimit} characters`),
  pronouns: z.enum(pronounOptions),
  location: z.string().trim().max(60, 'Keep it under 60 characters'),
  company: z.string().trim().max(60, 'Keep it under 60 characters'),
  website: z
    .string()
    .trim()
    .refine(value => value === '' || isUrl(value), 'Enter a full URL, e.g. https://example.dev'),
  timezone: z.enum(timezoneOptions),
  availability: z.enum(['open', 'focused', 'away']),
  github: handle,
  x: handle,
  linkedin: handle,
  skills: z.array(z.string()).max(maxSkills),
  pinnedRepos: z.array(z.string()).max(maxPinned),
  connections: z.object({ github: z.boolean(), reddit: z.boolean(), google: z.boolean() }),
  visibility: z.enum(['public', 'workspace', 'private']),
  emailVisibility: z.enum(['everyone', 'workspace', 'hidden']),
  showPrivateContributions: z.boolean(),
  showActivityOverview: z.boolean(),
  showAchievements: z.boolean(),
  notifyMentions: z.boolean(),
  notifyReviews: z.boolean(),
  notifyReleases: z.boolean(),
  digest: z.enum(['off', 'daily', 'weekly'])
})

export type ProfileValues = z.infer<typeof profileSchema>

export type ProfileErrors = Partial<Record<keyof ProfileValues, string>>

export type UpdateProfile = <K extends keyof ProfileValues>(key: K, value: ProfileValues[K]) => void

export const defaultProfile: ProfileValues = {
  avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-93.png',
  firstName: 'Noah',
  lastName: 'Keller',
  username: 'noah-keller',
  headline: 'Staff engineer · design systems & developer tooling',
  bio: 'Building accessible design systems.',
  pronouns: 'she/her',
  location: 'Bern, Switzerland',
  company: 'Atlas Lane',
  website: 'https://noahkeller.dev',
  timezone: 'Central Europe (UTC+1)',
  availability: 'open',
  github: 'noahkeller',
  x: 'noah_builds',
  linkedin: 'noah-keller',
  skills: ['TypeScript', 'React', 'Design Systems'],
  pinnedRepos: ['atlas-ui', 'tokens-pipeline'],
  connections: { github: false, reddit: false, google: false },
  visibility: 'workspace',
  emailVisibility: 'workspace',
  showPrivateContributions: true,
  showActivityOverview: true,
  showAchievements: true,
  notifyMentions: true,
  notifyReviews: true,
  notifyReleases: false,
  digest: 'weekly'
}

export type Repository = {
  name: string
  description: string
  language: string
  languageDot: string
  stars: number
  forks: number
  updatedDays: number
  visibility: 'Public' | 'Private'
}

export const repositories: Repository[] = [
  {
    name: 'atlas-ui',
    description: 'Accessible React component library powering every Atlas Lane product surface.',
    language: 'TypeScript',
    languageDot: 'bg-chart-1',
    stars: 2418,
    forks: 164,
    updatedDays: 1,
    visibility: 'Public'
  },
  {
    name: 'tokens-pipeline',
    description: 'Design token compiler that ships CSS variables, Tailwind presets and native themes.',
    language: 'TypeScript',
    languageDot: 'bg-chart-1',
    stars: 936,
    forks: 71,
    updatedDays: 3,
    visibility: 'Public'
  },
  {
    name: 'release-radar',
    description: 'CLI that turns merged pull requests into changelogs and release notes.',
    language: 'Rust',
    languageDot: 'bg-chart-2',
    stars: 612,
    forks: 38,
    updatedDays: 6,
    visibility: 'Public'
  },
  {
    name: 'ops-console',
    description: 'Internal admin console for workspace provisioning and access reviews.',
    language: 'TypeScript',
    languageDot: 'bg-chart-1',
    stars: 24,
    forks: 3,
    updatedDays: 2,
    visibility: 'Private'
  },
  {
    name: 'schema-lens',
    description: 'GraphQL schema explorer with breaking-change detection in CI.',
    language: 'Go',
    languageDot: 'bg-chart-3',
    stars: 421,
    forks: 29,
    updatedDays: 14,
    visibility: 'Public'
  },
  {
    name: 'icon-forge',
    description: 'Batch-optimises SVG icon sets and generates typed React exports.',
    language: 'JavaScript',
    languageDot: 'bg-chart-4',
    stars: 288,
    forks: 17,
    updatedDays: 32,
    visibility: 'Public'
  },
  {
    name: 'metrics-notebook',
    description: 'Product analytics notebooks with reproducible SQL and chart snapshots.',
    language: 'Python',
    languageDot: 'bg-chart-5',
    stars: 57,
    forks: 6,
    updatedDays: 9,
    visibility: 'Private'
  }
]

export const languageShare = [
  { name: 'TypeScript', share: 62, bar: 'bg-chart-1' },
  { name: 'Rust', share: 15, bar: 'bg-chart-2' },
  { name: 'Go', share: 11, bar: 'bg-chart-3' },
  { name: 'Other', share: 12, bar: 'bg-muted-foreground/50' }
] as const

export const accountOptions = [
  { key: 'github', name: 'GitHub', description: 'Sync commits, pull requests and reviews.' },
  { key: 'reddit', name: 'Reddit', description: 'Share your posts and community karma.' },
  { key: 'google', name: 'Google', description: 'Sync your Google profile and activity.' }
] as const

export const formatStars = (value: number) => (value >= 1000 ? `${(value / 1000).toFixed(1)}k` : String(value))

export const formatUpdated = (days: number) => (days === 1 ? 'Updated yesterday' : `Updated ${days}d ago`)

export const getInitials = (firstName: string, lastName: string) =>
  `${firstName.trim().charAt(0)}${lastName.trim().charAt(0)}`.toUpperCase() || 'U'
