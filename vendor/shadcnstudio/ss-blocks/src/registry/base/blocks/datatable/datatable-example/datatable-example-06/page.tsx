import { Card } from '@/components/ui/card'

import CustomersDatatable, {
  type Customer
} from '@/components/shadcn-studio/blocks/datatable-example-06/datatable-example-06'

const avatarUrl = (n: number) => `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${n}.png`

const COMPANY_COLORS = [
  'bg-pink-600/10 text-pink-600 dark:bg-pink-400/10 dark:text-pink-400',
  'bg-violet-600/10 text-violet-600 dark:bg-violet-400/10 dark:text-violet-400',
  'bg-blue-600/10 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400',
  'bg-orange-600/10 text-orange-600 dark:bg-orange-400/10 dark:text-orange-400',
  'bg-teal-600/10 text-teal-600 dark:bg-teal-400/10 dark:text-teal-400',
  'bg-destructive/10 text-destructive',
  'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
  'bg-indigo-600/10 text-indigo-600 dark:bg-indigo-400/10 dark:text-indigo-400',
  'bg-emerald-600/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400',
  'bg-cyan-600/10 text-cyan-600 dark:bg-cyan-400/10 dark:text-cyan-400',
  'bg-fuchsia-600/10 text-fuchsia-600 dark:bg-fuchsia-400/10 dark:text-fuchsia-400',
  'bg-lime-600/10 text-lime-600 dark:bg-lime-400/10 dark:text-lime-400'
]

const joinedAt = (monthsAgo: number) => {
  const date = new Date(Date.UTC(2026, 8, 23))

  date.setUTCMonth(date.getUTCMonth() - monthsAgo)

  return date.toISOString()
}

const customerData: Customer[] = [
  {
    id: 'cus-01',
    name: 'Diego Fernandez',
    email: 'diego@solsticeanalytics.com',
    avatar: avatarUrl(83),
    company: { name: 'Solstice Analytics', initial: 'SA', className: COMPANY_COLORS[0] },
    plan: 'enterprise',
    role: { title: 'Head of Growth', department: 'Marketing' },
    location: { country: 'Spain', countryCode: 'ES', timezone: 'CET (UTC+1)' },
    balance: { amount: 18320.4, changePercent: 9.1 },
    status: 'active',
    joinedAt: joinedAt(2)
  },
  {
    id: 'cus-02',
    name: 'Wei Zhang',
    email: 'wei@jadecloud.com',
    avatar: avatarUrl(79),
    company: { name: 'Jade Cloud', initial: 'JC', className: COMPANY_COLORS[1] },
    plan: 'pro',
    role: { title: 'Infrastructure Lead', department: 'Engineering' },
    location: { country: 'China', countryCode: 'CN', timezone: 'CST (UTC+8)' },
    balance: { amount: 9450.2, changePercent: 2.6 },
    status: 'active',
    joinedAt: joinedAt(10)
  },
  {
    id: 'cus-03',
    name: 'Aisha Rahman',
    email: 'aisha@meridianbank.com',
    avatar: avatarUrl(81),
    company: { name: 'Meridian Bank', initial: 'MB', className: COMPANY_COLORS[2] },
    plan: 'starter',
    role: { title: 'Compliance Officer', department: 'Legal' },
    location: { country: 'Bangladesh', countryCode: 'BD', timezone: 'BST (UTC+6)' },
    balance: { amount: 3670.15, changePercent: 0.9 },
    status: 'pending',
    joinedAt: joinedAt(3)
  },
  {
    id: 'cus-04',
    name: 'Henrik Larsen',
    email: 'henrik@birchrobotics.com',
    avatar: avatarUrl(77),
    company: { name: 'Birch Robotics', initial: 'BR', className: COMPANY_COLORS[3] },
    plan: 'enterprise',
    role: { title: 'Head of Product', department: 'Product' },
    location: { country: 'Denmark', countryCode: 'DK', timezone: 'CET (UTC+1)' },
    balance: { amount: 16890.75, changePercent: 7.3 },
    status: 'active',
    joinedAt: joinedAt(15)
  },
  {
    id: 'cus-05',
    name: 'Camila Duarte',
    email: 'camila@copacabanamedia.com',
    avatar: avatarUrl(84),
    company: { name: 'Copacabana Media', initial: 'CM', className: COMPANY_COLORS[4] },
    plan: 'free',
    role: { title: 'UX Researcher', department: 'Design' },
    location: { country: 'Brazil', countryCode: 'BR', timezone: 'BRT (UTC-3)' },
    balance: { amount: 2210.6, changePercent: -2.1 },
    status: 'inactive',
    joinedAt: joinedAt(7)
  },
  {
    id: 'cus-06',
    name: 'Youssef El-Amin',
    email: 'youssef@saharanetworks.com',
    avatar: avatarUrl(90),
    company: { name: 'Sahara Networks', initial: 'SN', className: COMPANY_COLORS[5] },
    plan: 'free',
    role: { title: 'Site Reliability Engineer', department: 'Engineering' },
    location: { country: 'Morocco', countryCode: 'MA', timezone: 'WET (UTC+0)' },
    balance: { amount: 890.3, changePercent: -8.7, hasAlert: true },
    status: 'blocked',
    joinedAt: joinedAt(19)
  },
  {
    id: 'cus-07',
    name: 'Hana Kobayashi',
    email: 'hana@sakuracommerce.com',
    avatar: avatarUrl(91),
    company: { name: 'Sakura Commerce', initial: 'SC', className: COMPANY_COLORS[6] },
    plan: 'pro',
    role: { title: 'VP Marketing', department: 'Marketing' },
    location: { country: 'Japan', countryCode: 'JP', timezone: 'JST (UTC+9)' },
    balance: { amount: 11230.85, changePercent: 4.5 },
    status: 'active',
    joinedAt: joinedAt(6)
  },
  {
    id: 'cus-08',
    name: 'Ravi Chandran',
    email: 'ravi@coralbayinsurance.com',
    avatar: avatarUrl(75),
    company: { name: 'Coral Bay Insurance', initial: 'CB', className: COMPANY_COLORS[7] },
    plan: 'pro',
    role: { title: 'Solutions Consultant', department: 'Sales' },
    location: { country: 'Sri Lanka', countryCode: 'LK', timezone: 'SLST (UTC+5:30)' },
    balance: { amount: 6980.4, changePercent: 3.0 },
    status: 'active',
    joinedAt: joinedAt(4)
  },
  {
    id: 'cus-09',
    name: 'Freya Nilsen',
    email: 'freya@fjellheimoutdoors.com',
    avatar: avatarUrl(86),
    company: { name: 'Fjellheim Outdoors', initial: 'FO', className: COMPANY_COLORS[8] },
    plan: 'starter',
    role: { title: 'Talent Acquisition Lead', department: 'People' },
    location: { country: 'Norway', countryCode: 'NO', timezone: 'CET (UTC+1)' },
    balance: { amount: 4120.9, changePercent: 1.5 },
    status: 'pending',
    joinedAt: joinedAt(9)
  },
  {
    id: 'cus-10',
    name: 'Boitumelo Dlamini',
    email: 'boitumelo@kalaharifintech.com',
    avatar: avatarUrl(92),
    company: { name: 'Kalahari Fintech', initial: 'KF', className: COMPANY_COLORS[9] },
    plan: 'starter',
    role: { title: 'Backend Developer', department: 'Engineering' },
    location: { country: 'South Africa', countryCode: 'ZA', timezone: 'SAST (UTC+2)' },
    balance: { amount: 5230.2, changePercent: -1.9 },
    status: 'inactive',
    joinedAt: joinedAt(17)
  },
  {
    id: 'cus-11',
    name: 'Omar Al-Farsi',
    email: 'omar@pearlcoastlogistics.com',
    avatar: avatarUrl(74),
    company: { name: 'Pearl Coast Logistics', initial: 'PC', className: COMPANY_COLORS[10] },
    plan: 'enterprise',
    role: { title: 'Regional Director', department: 'Operations' },
    location: { country: 'Oman', countryCode: 'OM', timezone: 'GST (UTC+4)' },
    balance: { amount: 24560.1, changePercent: 13.2 },
    status: 'active',
    joinedAt: joinedAt(5)
  },
  {
    id: 'cus-12',
    name: 'Siobhan Murphy',
    email: 'siobhan@emeraldislefoods.com',
    avatar: avatarUrl(80),
    company: { name: 'Emerald Isle Foods', initial: 'EI', className: COMPANY_COLORS[11] },
    plan: 'free',
    role: { title: 'IT Director', department: 'IT' },
    location: { country: 'Ireland', countryCode: 'IE', timezone: 'GMT (UTC+0)' },
    balance: { amount: 1120.75, changePercent: -10.4, hasAlert: true },
    status: 'blocked',
    joinedAt: joinedAt(21)
  },
  {
    id: 'cus-13',
    name: 'Ji-hoon Park',
    email: 'jihoon@hanbitstudios.com',
    avatar: avatarUrl(78),
    company: { name: 'Hanbit Studios', initial: 'HS', className: COMPANY_COLORS[0] },
    plan: 'starter',
    role: { title: 'HR Manager', department: 'People' },
    location: { country: 'South Korea', countryCode: 'KR', timezone: 'KST (UTC+9)' },
    balance: { amount: 3980.55, changePercent: -0.6 },
    status: 'inactive',
    joinedAt: joinedAt(8)
  },
  {
    id: 'cus-14',
    name: 'Valentina Rossi',
    email: 'valentina@etnavineyards.com',
    avatar: avatarUrl(82),
    company: { name: 'Etna Vineyards', initial: 'EV', className: COMPANY_COLORS[1] },
    plan: 'enterprise',
    role: { title: 'Account Manager', department: 'Sales' },
    location: { country: 'Italy', countryCode: 'IT', timezone: 'CET (UTC+1)' },
    balance: { amount: 14780.3, changePercent: 6.1 },
    status: 'active',
    joinedAt: joinedAt(13)
  },
  {
    id: 'cus-15',
    name: 'Nadia Petrov',
    email: 'nadia@balticshipyards.com',
    avatar: avatarUrl(87),
    company: { name: 'Baltic Shipyards', initial: 'BS', className: COMPANY_COLORS[2] },
    plan: 'pro',
    role: { title: 'Legal Advisor', department: 'Legal' },
    location: { country: 'Latvia', countryCode: 'LV', timezone: 'EET (UTC+2)' },
    balance: { amount: 7340.65, changePercent: 1.8 },
    status: 'pending',
    joinedAt: joinedAt(3)
  },
  {
    id: 'cus-16',
    name: 'Connor Blake',
    email: 'connor@highlandtelecom.com',
    avatar: avatarUrl(88),
    company: { name: 'Highland Telecom', initial: 'HT', className: COMPANY_COLORS[3] },
    plan: 'pro',
    role: { title: 'Support Specialist', department: 'Support' },
    location: { country: 'United Kingdom', countryCode: 'GB', timezone: 'GMT (UTC+0)' },
    balance: { amount: 8650.4, changePercent: 3.6 },
    status: 'active',
    joinedAt: joinedAt(11)
  },
  {
    id: 'cus-17',
    name: 'Layla Haddad',
    email: 'layla@cedargroveretail.com',
    avatar: avatarUrl(85),
    company: { name: 'Cedar Grove Retail', initial: 'CG', className: COMPANY_COLORS[4] },
    plan: 'free',
    role: { title: 'Digital Marketer', department: 'Marketing' },
    location: { country: 'Lebanon', countryCode: 'LB', timezone: 'EET (UTC+2)' },
    balance: { amount: 2980.15, changePercent: -1.4 },
    status: 'inactive',
    joinedAt: joinedAt(6)
  },
  {
    id: 'cus-18',
    name: 'Samuel Okon',
    email: 'samuel@nigerdeltaenergy.com',
    avatar: avatarUrl(89),
    company: { name: 'Niger Delta Energy', initial: 'ND', className: COMPANY_COLORS[5] },
    plan: 'enterprise',
    role: { title: 'Finance Director', department: 'Finance' },
    location: { country: 'Nigeria', countryCode: 'NG', timezone: 'WAT (UTC+1)' },
    balance: { amount: 19870.5, changePercent: 8.8 },
    status: 'active',
    joinedAt: joinedAt(16)
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full gap-0 py-0'>
          <CustomersDatatable data={customerData} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
