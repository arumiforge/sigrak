import { Card } from '@/components/ui/card'

import TargetActualTracker, {
  type Rep
} from '@/components/shadcn-studio/blocks/datatable-advanced-05/datatable-advanced-05'

const avatarUrl = (index: number) => `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${index}.png`

const reps: Rep[] = [
  {
    id: 'rep-olivia-chen',
    name: 'Olivia Chen',
    avatar: avatarUrl(76),
    avatarFallback: 'OC',
    team: 'Enterprise',
    region: 'Southeast',
    segment: 'Services',
    target: 60000,
    actual: 62400,
    history: [0.82, 0.9, 0.85, 0.97, 0.92, 1.04]
  },
  {
    id: 'rep-marcus-webb',
    name: 'Marcus Webb',
    avatar: avatarUrl(74),
    avatarFallback: 'MW',
    team: 'Mid-Market',
    region: 'Midwest',
    segment: 'Renewals',
    target: 64300,
    actual: 59800,
    history: [0.88, 0.93, 0.87, 0.95, 0.89, 0.93]
  },
  {
    id: 'rep-priya-shah',
    name: 'Priya Shah',
    avatar: avatarUrl(80),
    avatarFallback: 'PS',
    team: 'SMB',
    region: 'West',
    segment: 'Software',
    target: 68600,
    actual: 73400,
    history: [1.0, 0.93, 0.97, 0.85, 0.89, 0.77]
  },
  {
    id: 'rep-daniel-kim',
    name: 'Daniel Kim',
    avatar: avatarUrl(75),
    avatarFallback: 'DK',
    team: 'Channel',
    region: 'Northeast',
    segment: 'Hardware',
    target: 72900,
    actual: 74400,
    history: [0.86, 0.93, 0.88, 0.99, 0.94, 1.06]
  },
  {
    id: 'rep-sofia-martinez',
    name: 'Sofia Martinez',
    avatar: avatarUrl(81),
    avatarFallback: 'SM',
    team: 'Enterprise',
    region: 'Southeast',
    segment: 'Services',
    target: 77200,
    actual: 73300,
    history: [0.91, 0.95, 0.89, 0.97, 0.9, 0.93]
  },
  {
    id: 'rep-ethan-brooks',
    name: 'Ethan Brooks',
    avatar: avatarUrl(77),
    avatarFallback: 'EB',
    team: 'Mid-Market',
    region: 'Midwest',
    segment: 'Renewals',
    target: 81500,
    actual: 61100,
    history: [0.95, 0.88, 0.92, 0.8, 0.84, 0.71]
  },
  {
    id: 'rep-layla-hassan',
    name: 'Layla Hassan',
    avatar: avatarUrl(82),
    avatarFallback: 'LH',
    team: 'SMB',
    region: 'West',
    segment: 'Software',
    target: 85800,
    actual: 90100,
    history: [0.9, 0.96, 0.91, 1.0, 0.95, 1.07]
  },
  {
    id: 'rep-noah-carter',
    name: 'Noah Carter',
    avatar: avatarUrl(78),
    avatarFallback: 'NC',
    team: 'Channel',
    region: 'Northeast',
    segment: 'Hardware',
    target: 90100,
    actual: 81100,
    history: [0.85, 0.9, 0.84, 0.92, 0.86, 0.91]
  },
  {
    id: 'rep-grace-lin',
    name: 'Grace Lin',
    avatar: avatarUrl(84),
    avatarFallback: 'GL',
    team: 'Enterprise',
    region: 'Southeast',
    segment: 'Services',
    target: 94400,
    actual: 73600,
    history: [1.05, 0.97, 1.01, 0.85, 0.9, 0.73]
  },
  {
    id: 'rep-victor-ruiz',
    name: 'Victor Ruiz',
    avatar: avatarUrl(79),
    avatarFallback: 'VR',
    team: 'Mid-Market',
    region: 'Midwest',
    segment: 'Renewals',
    target: 98700,
    actual: 107600,
    history: [0.82, 0.9, 0.85, 0.97, 0.92, 1.04]
  },
  {
    id: 'rep-amara-okafor',
    name: 'Amara Okafor',
    avatar: avatarUrl(85),
    avatarFallback: 'AO',
    team: 'SMB',
    region: 'West',
    segment: 'Software',
    target: 103000,
    actual: 95800,
    history: [0.88, 0.93, 0.87, 0.95, 0.89, 0.93]
  },
  {
    id: 'rep-liam-foster',
    name: 'Liam Foster',
    avatar: avatarUrl(83),
    avatarFallback: 'LF',
    team: 'Channel',
    region: 'Northeast',
    segment: 'Hardware',
    target: 107300,
    actual: 85800,
    history: [1.0, 0.93, 0.97, 0.85, 0.89, 0.77]
  },
  {
    id: 'rep-chloe-bennett',
    name: 'Chloe Bennett',
    avatar: avatarUrl(86),
    avatarFallback: 'CB',
    team: 'Enterprise',
    region: 'Southeast',
    segment: 'Services',
    target: 111600,
    actual: 115000,
    history: [0.86, 0.93, 0.88, 0.99, 0.94, 1.06]
  },
  {
    id: 'rep-raj-patel',
    name: 'Raj Patel',
    avatar: avatarUrl(88),
    avatarFallback: 'RP',
    team: 'Mid-Market',
    region: 'Midwest',
    segment: 'Renewals',
    target: 115900,
    actual: 110100,
    history: [0.91, 0.95, 0.89, 0.97, 0.9, 0.93]
  },
  {
    id: 'rep-isabella-rossi',
    name: 'Isabella Rossi',
    avatar: avatarUrl(87),
    avatarFallback: 'IR',
    team: 'SMB',
    region: 'West',
    segment: 'Software',
    target: 120200,
    actual: 90200,
    history: [0.95, 0.88, 0.92, 0.8, 0.84, 0.71]
  },
  {
    id: 'rep-caleb-young',
    name: 'Caleb Young',
    avatar: avatarUrl(89),
    avatarFallback: 'CY',
    team: 'Channel',
    region: 'Northeast',
    segment: 'Hardware',
    target: 124500,
    actual: 132000,
    history: [0.9, 0.96, 0.91, 1.0, 0.95, 1.07]
  },
  {
    id: 'rep-mei-tanaka',
    name: 'Mei Tanaka',
    avatar: avatarUrl(91),
    avatarFallback: 'MT',
    team: 'Enterprise',
    region: 'Southeast',
    segment: 'Services',
    target: 128800,
    actual: 115900,
    history: [0.85, 0.9, 0.84, 0.92, 0.86, 0.91]
  },
  {
    id: 'rep-oscar-dubois',
    name: 'Oscar Dubois',
    avatar: avatarUrl(90),
    avatarFallback: 'OD',
    team: 'Mid-Market',
    region: 'Midwest',
    segment: 'Renewals',
    target: 133100,
    actual: 103800,
    history: [1.05, 0.97, 1.01, 0.85, 0.9, 0.73]
  },
  {
    id: 'rep-nadia-haddad',
    name: 'Nadia Haddad',
    avatar: avatarUrl(92),
    avatarFallback: 'NH',
    team: 'SMB',
    region: 'West',
    segment: 'Software',
    target: 137400,
    actual: 138800,
    history: [0.82, 0.9, 0.85, 0.97, 0.92, 1.04]
  },
  {
    id: 'rep-tyler-morgan',
    name: 'Tyler Morgan',
    avatar: avatarUrl(93),
    avatarFallback: 'TM',
    team: 'Channel',
    region: 'Northeast',
    segment: 'Hardware',
    target: 141700,
    actual: 131800,
    history: [0.88, 0.93, 0.87, 0.95, 0.89, 0.93]
  },
  {
    id: 'rep-freya-nilsson',
    name: 'Freya Nilsson',
    avatar: avatarUrl(76),
    avatarFallback: 'FN',
    team: 'Enterprise',
    region: 'Southeast',
    segment: 'Services',
    target: 146000,
    actual: 157700,
    history: [1.0, 0.93, 0.97, 0.85, 0.89, 0.77]
  },
  {
    id: 'rep-khalid-rahman',
    name: 'Khalid Rahman',
    avatar: avatarUrl(74),
    avatarFallback: 'KR',
    team: 'Mid-Market',
    region: 'Midwest',
    segment: 'Renewals',
    target: 150300,
    actual: 141300,
    history: [0.86, 0.93, 0.88, 0.99, 0.94, 1.06]
  },
  {
    id: 'rep-hannah-wright',
    name: 'Hannah Wright',
    avatar: avatarUrl(80),
    avatarFallback: 'HW',
    team: 'SMB',
    region: 'West',
    segment: 'Software',
    target: 154600,
    actual: 160800,
    history: [0.91, 0.95, 0.89, 0.97, 0.9, 0.93]
  },
  {
    id: 'rep-diego-alvarez',
    name: 'Diego Alvarez',
    avatar: avatarUrl(75),
    avatarFallback: 'DA',
    team: 'Channel',
    region: 'Northeast',
    segment: 'Hardware',
    target: 158900,
    actual: 139800,
    history: [0.95, 0.88, 0.92, 0.8, 0.84, 0.71]
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full rounded-lg py-0'>
          <TargetActualTracker data={reps} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
