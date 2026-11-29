import { Card } from '@/components/ui/card'

import BudgetGrid, {
  type BudgetLine
} from '@/components/shadcn-studio/blocks/datatable-advanced-06/datatable-advanced-06'

const hashString = (value: string) => {
  let hash = 0

  for (let index = 0; index < value.length; index++) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0
  }

  return hash
}

const OWNER_AVATAR_ID: Record<string, number> = {
  'Maya Chen': 76,
  'Jordan Patel': 77,
  'Alex Rivera': 78,
  'Sam Okafor': 79,
  'Priya Shah': 80,
  'Liam Novak': 74,
  'Nina Torres': 84,
  'Chris Dube': 83,
  'Omar Haddad': 75
}

const ownerAvatarUrl = (name: string) =>
  `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${OWNER_AVATAR_ID[name] ?? (hashString(name) % 20) + 74}.png`

/** Decorrelates month-to-month shape and growth % across line items that share a department's seasonal curve. */
const jitterMonths = (seed: string, months: number[]) =>
  months.map((value, index) => {
    const noise = (hashString(`${seed}-${index}`) % 41) / 100 - 0.2

    return Math.max(Math.round(value * (1 + noise)), 0)
  })

const rawBudgetLines: BudgetLine[] = [
  {
    id: 'budget-marketing-digital-ads',
    name: 'Digital Ads',
    department: 'Marketing',
    owner: 'Maya Chen',
    ownerAvatar: ownerAvatarUrl('Maya Chen'),
    priority: 'strategic',
    cap: 120000,
    months: [6738, 7701, 9626, 10589, 9626, 7701, 5776, 6738, 9626, 12514, 15402, 16363]
  },
  {
    id: 'budget-marketing-content-brand',
    name: 'Content & Brand',
    department: 'Marketing',
    owner: 'Jordan Patel',
    ownerAvatar: ownerAvatarUrl('Jordan Patel'),
    priority: 'discretionary',
    cap: 60000,
    months: [3386, 3870, 4837, 5321, 4837, 3870, 2902, 3386, 4837, 6289, 7740, 8225]
  },
  {
    id: 'budget-marketing-events-sponsorships',
    name: 'Events & Sponsorships',
    department: 'Marketing',
    owner: 'Maya Chen',
    ownerAvatar: ownerAvatarUrl('Maya Chen'),
    priority: 'discretionary',
    cap: 80000,
    months: [4712, 5385, 6732, 7405, 6732, 5385, 4039, 4712, 6732, 8751, 10771, 11444]
  },
  {
    id: 'budget-marketing-lifecycle-email',
    name: 'Lifecycle & Email',
    department: 'Marketing',
    owner: 'Jordan Patel',
    ownerAvatar: ownerAvatarUrl('Jordan Patel'),
    priority: 'essential',
    cap: 35000,
    months: [1975, 2257, 2821, 3103, 2821, 2257, 1693, 1975, 2821, 3667, 4514, 4796]
  },
  {
    id: 'budget-engineering-cloud-infrastructure',
    name: 'Cloud Infrastructure',
    department: 'Engineering',
    owner: 'Alex Rivera',
    ownerAvatar: ownerAvatarUrl('Alex Rivera'),
    priority: 'essential',
    cap: 280000,
    months: [23400, 23400, 26000, 28600, 23400, 20800, 18200, 20800, 26000, 33800, 26000, 41600]
  },
  {
    id: 'budget-engineering-tooling-licenses',
    name: 'Tooling & Licenses',
    department: 'Engineering',
    owner: 'Sam Okafor',
    ownerAvatar: ownerAvatarUrl('Sam Okafor'),
    priority: 'essential',
    cap: 90000,
    months: [6870, 6870, 7633, 8397, 6870, 6107, 5343, 6107, 7633, 9923, 7633, 12214]
  },
  {
    id: 'budget-engineering-contractor-spend',
    name: 'Contractor Spend',
    department: 'Engineering',
    owner: 'Alex Rivera',
    ownerAvatar: ownerAvatarUrl('Alex Rivera'),
    priority: 'strategic',
    cap: 150000,
    months: [11138, 11138, 12375, 13613, 11138, 9900, 8663, 9900, 12375, 16088, 12375, 19797]
  },
  {
    id: 'budget-sales-travel-events',
    name: 'Travel & Events',
    department: 'Sales',
    owner: 'Priya Shah',
    ownerAvatar: ownerAvatarUrl('Priya Shah'),
    priority: 'discretionary',
    cap: 70000,
    months: [4311, 4311, 8083, 4311, 4311, 8083, 4311, 4311, 8083, 4311, 4311, 9163]
  },
  {
    id: 'budget-sales-commissions',
    name: 'Commissions',
    department: 'Sales',
    owner: 'Liam Novak',
    ownerAvatar: ownerAvatarUrl('Liam Novak'),
    priority: 'essential',
    cap: 200000,
    months: [12622, 12622, 23667, 12622, 12622, 23667, 12622, 12622, 23667, 12622, 12622, 26823]
  },
  {
    id: 'budget-sales-crm-tools',
    name: 'CRM & Tools',
    department: 'Sales',
    owner: 'Priya Shah',
    ownerAvatar: ownerAvatarUrl('Priya Shah'),
    priority: 'essential',
    cap: 36000,
    months: [2508, 2508, 4702, 2508, 2508, 4702, 2508, 2508, 4702, 2508, 2508, 5330]
  },
  {
    id: 'budget-operations-office-supplies',
    name: 'Office Supplies',
    department: 'Operations',
    owner: 'Nina Torres',
    ownerAvatar: ownerAvatarUrl('Nina Torres'),
    priority: 'discretionary',
    cap: 27000,
    months: [2269, 2269, 2269, 2269, 2017, 2017, 2017, 2269, 2269, 2774, 3278, 3783]
  },
  {
    id: 'budget-operations-logistics',
    name: 'Logistics',
    department: 'Operations',
    owner: 'Chris Dube',
    ownerAvatar: ownerAvatarUrl('Chris Dube'),
    priority: 'essential',
    cap: 50000,
    months: [3831, 3831, 3831, 3831, 3405, 3405, 3405, 3831, 3831, 4682, 5533, 6384]
  },
  {
    id: 'budget-operations-vendor-contracts',
    name: 'Vendor Contracts',
    department: 'Operations',
    owner: 'Nina Torres',
    ownerAvatar: ownerAvatarUrl('Nina Torres'),
    priority: 'strategic',
    cap: 110000,
    months: [8431, 8431, 8431, 8431, 7494, 7494, 7494, 8431, 8431, 10304, 12178, 14050]
  },
  {
    id: 'budget-facilities-rent-utilities',
    name: 'Rent & Utilities',
    department: 'Facilities',
    owner: 'Omar Haddad',
    ownerAvatar: ownerAvatarUrl('Omar Haddad'),
    priority: 'essential',
    cap: 180000,
    months: [15781, 14027, 14027, 12274, 12274, 15781, 19287, 19287, 14027, 12274, 14027, 17534]
  },
  {
    id: 'budget-facilities-maintenance',
    name: 'Maintenance',
    department: 'Facilities',
    owner: 'Omar Haddad',
    ownerAvatar: ownerAvatarUrl('Omar Haddad'),
    priority: 'discretionary',
    cap: 45000,
    months: [2500, 2500, 2917, 3750, 4167, 5417, 5833, 5417, 3750, 2917, 2500, 3332]
  },
  {
    id: 'budget-marketing-brand-partnerships',
    name: 'Brand Partnerships',
    department: 'Marketing',
    owner: 'Maya Chen',
    ownerAvatar: ownerAvatarUrl('Maya Chen'),
    priority: 'strategic',
    cap: 55000,
    months: [3102, 3545, 4431, 4874, 4431, 3545, 2659, 3102, 4431, 5760, 7089, 7531]
  },
  {
    id: 'budget-marketing-market-research',
    name: 'Market Research',
    department: 'Marketing',
    owner: 'Jordan Patel',
    ownerAvatar: ownerAvatarUrl('Jordan Patel'),
    priority: 'discretionary',
    cap: 23000,
    months: [1406, 1607, 2008, 2209, 2008, 1607, 1205, 1406, 2008, 2611, 3213, 3412]
  },
  {
    id: 'budget-engineering-security-compliance',
    name: 'Security & Compliance',
    department: 'Engineering',
    owner: 'Sam Okafor',
    ownerAvatar: ownerAvatarUrl('Sam Okafor'),
    priority: 'essential',
    cap: 130000,
    months: [9938, 9938, 11042, 12146, 9938, 8833, 7729, 8833, 11042, 14354, 11042, 17665]
  },
  {
    id: 'budget-engineering-qa-testing-tools',
    name: 'QA & Testing Tools',
    department: 'Engineering',
    owner: 'Alex Rivera',
    ownerAvatar: ownerAvatarUrl('Alex Rivera'),
    priority: 'essential',
    cap: 45000,
    months: [3345, 3345, 3717, 4088, 3345, 2973, 2602, 2973, 3717, 4832, 3717, 5946]
  },
  {
    id: 'budget-sales-sales-enablement',
    name: 'Sales Enablement',
    department: 'Sales',
    owner: 'Liam Novak',
    ownerAvatar: ownerAvatarUrl('Liam Novak'),
    priority: 'strategic',
    cap: 60000,
    months: [3784, 3784, 7095, 3784, 3784, 7095, 3784, 3784, 7095, 3784, 3784, 8043]
  },
  {
    id: 'budget-sales-partner-programs',
    name: 'Partner Programs',
    department: 'Sales',
    owner: 'Priya Shah',
    ownerAvatar: ownerAvatarUrl('Priya Shah'),
    priority: 'discretionary',
    cap: 48000,
    months: [3162, 3162, 5929, 3162, 3162, 5929, 3162, 3162, 5929, 3162, 3162, 6717]
  },
  {
    id: 'budget-operations-procurement',
    name: 'Procurement',
    department: 'Operations',
    owner: 'Chris Dube',
    ownerAvatar: ownerAvatarUrl('Chris Dube'),
    priority: 'essential',
    cap: 65000,
    months: [4962, 4962, 4962, 4962, 4410, 4410, 4410, 4962, 4962, 6064, 7167, 8267]
  },
  {
    id: 'budget-operations-employee-training',
    name: 'Employee Training',
    department: 'Operations',
    owner: 'Nina Torres',
    ownerAvatar: ownerAvatarUrl('Nina Torres'),
    priority: 'discretionary',
    cap: 38000,
    months: [2892, 2892, 2892, 2892, 2571, 2571, 2571, 2892, 2892, 3535, 4178, 4822]
  },
  {
    id: 'budget-facilities-security-access-control',
    name: 'Security & Access Control',
    department: 'Facilities',
    owner: 'Omar Haddad',
    ownerAvatar: ownerAvatarUrl('Omar Haddad'),
    priority: 'essential',
    cap: 42000,
    months: [3740, 3324, 3324, 2909, 2909, 3740, 4571, 4571, 3324, 2909, 3324, 4155]
  },
  {
    id: 'budget-facilities-workspace-furnishings',
    name: 'Workspace Furnishings',
    department: 'Facilities',
    owner: 'Omar Haddad',
    ownerAvatar: ownerAvatarUrl('Omar Haddad'),
    priority: 'discretionary',
    cap: 28000,
    months: [1528, 1528, 1782, 2292, 2546, 3310, 3565, 3310, 2292, 1782, 1528, 2037]
  }
]

const budgetLines: BudgetLine[] = rawBudgetLines.map(line => ({ ...line, months: jitterMonths(line.id, line.months) }))

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full rounded-lg py-0'>
          <BudgetGrid data={budgetLines} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
