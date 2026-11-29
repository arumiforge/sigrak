export type CompanyIndustry =
  | 'software'
  | 'fintech'
  | 'ecommerce'
  | 'healthcare'
  | 'media'
  | 'manufacturing'
  | 'education'
  | 'other'

export const COMPANY_INDUSTRY_OPTIONS: { value: CompanyIndustry; label: string }[] = [
  { value: 'software', label: 'Software' },
  { value: 'fintech', label: 'Fintech' },
  { value: 'ecommerce', label: 'E-commerce' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'media', label: 'Media' },
  { value: 'manufacturing', label: 'Manufacturing' },
  { value: 'education', label: 'Education' },
  { value: 'other', label: 'Other' }
]

export const COMPANY_INDUSTRY_LABELS = Object.fromEntries(
  COMPANY_INDUSTRY_OPTIONS.map(option => [option.value, option.label])
) as Record<CompanyIndustry, string>

export type BadgeTone = 'neutral' | 'info' | 'purple' | 'success' | 'warning' | 'danger'

export const BADGE_TONES: Record<BadgeTone, string> = {
  neutral:
    'bg-[color-mix(in_oklab,#595959_10%,transparent)] text-[#595959] border-[color-mix(in_oklab,#595959_30%,transparent)] dark:bg-[color-mix(in_oklab,#d3d3d3_10%,transparent)] dark:text-[#d3d3d3] dark:border-[color-mix(in_oklab,#d3d3d3_30%,transparent)]',
  info: 'bg-[color-mix(in_oklab,#3150bb_10%,transparent)] text-[#3150bb] border-[color-mix(in_oklab,#3150bb_30%,transparent)] dark:bg-[color-mix(in_oklab,#bbd0ff_10%,transparent)] dark:text-[#bbd0ff] dark:border-[color-mix(in_oklab,#bbd0ff_30%,transparent)]',
  purple:
    'bg-[color-mix(in_oklab,#5d47af_10%,transparent)] text-[#5d47af] border-[color-mix(in_oklab,#5d47af_30%,transparent)] dark:bg-[color-mix(in_oklab,#d8c5ff_10%,transparent)] dark:text-[#d8c5ff] dark:border-[color-mix(in_oklab,#d8c5ff_30%,transparent)]',
  success:
    'bg-[color-mix(in_oklab,#006936_10%,transparent)] text-[#006936] border-[color-mix(in_oklab,#006936_30%,transparent)] dark:bg-[color-mix(in_oklab,#59eca0_10%,transparent)] dark:text-[#59eca0] dark:border-[color-mix(in_oklab,#59eca0_30%,transparent)]',
  warning:
    'bg-[color-mix(in_oklab,#ab2800_10%,transparent)] text-[#ab2800] border-[color-mix(in_oklab,#ab2800_30%,transparent)] dark:bg-[color-mix(in_oklab,#ffba71_10%,transparent)] dark:text-[#ffba71] dark:border-[color-mix(in_oklab,#ffba71_30%,transparent)]',
  danger:
    'bg-[color-mix(in_oklab,#b5001b_10%,transparent)] text-[#b5001b] border-[color-mix(in_oklab,#b5001b_30%,transparent)] dark:bg-[color-mix(in_oklab,#ffb0ad_10%,transparent)] dark:text-[#ffb0ad] dark:border-[color-mix(in_oklab,#ffb0ad_30%,transparent)]'
}

export const TONE_LABELS: Record<BadgeTone, string> = {
  neutral: 'Neutral',
  info: 'Blue',
  purple: 'Purple',
  success: 'Green',
  warning: 'Orange',
  danger: 'Red'
}

const numberFormatter = new Intl.NumberFormat('en-US')

export const formatNumber = (value: number): string => numberFormatter.format(value)

export const formatCompactCurrency = (value: number): string => {
  const abs = Math.abs(value)
  const sign = value < 0 ? '-' : ''

  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`
  if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(1).replace(/\.0$/, '')}K`

  return `${sign}$${abs}`
}

export interface CompanyOwner {
  name: string
  avatar?: string
}

const AVATAR_BASE_URL = 'https://cdn.shadcnstudio.com/ss-assets/avatar'

export const COMPANY_OWNERS: CompanyOwner[] = [
  { name: 'Alex Morgan', avatar: `${AVATAR_BASE_URL}/avatar-1.png` },
  { name: 'Jamie Chen', avatar: `${AVATAR_BASE_URL}/avatar-2.png` },
  { name: 'Riley Patel', avatar: `${AVATAR_BASE_URL}/avatar-3.png` },
  { name: 'Sam Rivera', avatar: `${AVATAR_BASE_URL}/avatar-4.png` },
  { name: 'Priya Raghunathan', avatar: `${AVATAR_BASE_URL}/avatar-5.png` },
  { name: 'Dana Okonkwo', avatar: `${AVATAR_BASE_URL}/avatar-6.png` },
  { name: 'Tobias Lindqvist', avatar: `${AVATAR_BASE_URL}/avatar-7.png` },
  { name: 'Elena Vasquez', avatar: `${AVATAR_BASE_URL}/avatar-8.png` },
  { name: 'Noah Feldman', avatar: `${AVATAR_BASE_URL}/avatar-9.png` }
]

export interface Company {
  id: string
  name: string
  domainName?: string
  logo?: string
  employees?: number
  industry?: CompanyIndustry
  city?: string
  country?: string
  arr?: number
  owner?: CompanyOwner
  status: string
  icp?: boolean
}

export interface KanbanStageData {
  id: string
  title: string
  tone: BadgeTone
}

export interface KanbanAppData {
  stages: KanbanStageData[]
  companies: Company[]
}

export const getCompanyTotals = (companies: Company[]) => ({
  employeeTotal: companies.reduce((sum, company) => sum + (company.employees ?? 0), 0),
  arrTotal: companies.reduce((sum, company) => sum + (company.arr ?? 0), 0),
  icpTotal: companies.filter(company => company.icp).length
})

export type CompanyIcpFilter = 'all' | 'icp' | 'non-icp'

export type CompanySortOption = 'name-asc' | 'name-desc' | 'employees-desc' | 'employees-asc' | 'arr-desc' | 'arr-asc'

export const SORT_OPTION_LABELS: Record<CompanySortOption, string> = {
  'name-asc': 'Name (A–Z)',
  'name-desc': 'Name (Z–A)',
  'employees-desc': 'Employees (high–low)',
  'employees-asc': 'Employees (low–high)',
  'arr-desc': 'ARR (high–low)',
  'arr-asc': 'ARR (low–high)'
}

export const sortCompanies = (companies: Company[], sortBy: CompanySortOption | null): Company[] => {
  if (!sortBy) return companies

  const sorted = [...companies]

  sorted.sort((a, b) => {
    switch (sortBy) {
      case 'name-asc':
        return a.name.localeCompare(b.name)
      case 'name-desc':
        return b.name.localeCompare(a.name)
      case 'employees-desc':
        return (b.employees ?? 0) - (a.employees ?? 0)
      case 'employees-asc':
        return (a.employees ?? 0) - (b.employees ?? 0)
      case 'arr-desc':
        return (b.arr ?? 0) - (a.arr ?? 0)
      case 'arr-asc':
        return (a.arr ?? 0) - (b.arr ?? 0)
      default:
        return 0
    }
  })

  return sorted
}

export const matchesCompanyFilters = (
  company: Company,
  industryFilter: Set<CompanyIndustry>,
  icpFilter: CompanyIcpFilter
): boolean => {
  if (industryFilter.size > 0 && (!company.industry || !industryFilter.has(company.industry))) return false
  if (icpFilter === 'icp' && !company.icp) return false
  if (icpFilter === 'non-icp' && company.icp) return false

  return true
}
