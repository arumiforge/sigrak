import { Card } from '@/components/ui/card'

import EmployeeDatatable, {
  type AttendanceStatus,
  type Employee
} from '@/components/shadcn-studio/blocks/datatable-advanced-02/datatable-advanced-02'

type EmployeeSeed = {
  id: string
  name: string
  email: string
  avatar: string
  avatarFallback: string
  team: string
  role: string
  days: { status: AttendanceStatus; hours: number }[]
  targetHours: number
  previousWeekHours: number
  weeklyTrend: number[]
  approvalStatus: 'pending' | 'approved'
}

const employeeSeeds: EmployeeSeed[] = [
  {
    id: 'emp_001',
    name: 'Olivia Bennett',
    email: 'olivia.bennett@shadcnstudio.dev',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
    avatarFallback: 'OB',
    team: 'Engineering',
    role: 'Senior Engineer',
    days: [
      { status: 'present', hours: 7.7 },
      { status: 'present', hours: 8.6 },
      { status: 'present', hours: 7.9 },
      { status: 'present', hours: 7.7 },
      { status: 'leave', hours: 0 },
      { status: 'weekend', hours: 0 },
      { status: 'weekend', hours: 0 }
    ],
    targetHours: 35,
    previousWeekHours: 33.3,
    weeklyTrend: [35.7, 30.8, 32.8, 30.5, 31.6, 31.9],
    approvalStatus: 'approved'
  },
  {
    id: 'emp_002',
    name: 'Liam Carter',
    email: 'liam.carter@shadcnstudio.dev',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png',
    avatarFallback: 'LC',
    team: 'Engineering',
    role: 'Backend Engineer',
    days: [
      { status: 'late', hours: 6.4 },
      { status: 'present', hours: 8.3 },
      { status: 'present', hours: 8.6 },
      { status: 'present', hours: 8.6 },
      { status: 'late', hours: 6.1 },
      { status: 'weekend', hours: 0 },
      { status: 'weekend', hours: 0 }
    ],
    targetHours: 40,
    previousWeekHours: 38.7,
    weeklyTrend: [40.6, 35.7, 40.5, 39.9, 37.7, 38.0],
    approvalStatus: 'pending'
  },
  {
    id: 'emp_003',
    name: 'Emma Diaz',
    email: 'emma.diaz@shadcnstudio.dev',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png',
    avatarFallback: 'ED',
    team: 'Engineering',
    role: 'Frontend Engineer',
    days: [
      { status: 'present', hours: 7.8 },
      { status: 'present', hours: 8.6 },
      { status: 'late', hours: 5.7 },
      { status: 'present', hours: 8.1 },
      { status: 'present', hours: 8.0 },
      { status: 'weekend', hours: 0 },
      { status: 'weekend', hours: 0 }
    ],
    targetHours: 40,
    previousWeekHours: 39.0,
    weeklyTrend: [40.8, 40.4, 39.2, 41.8, 38.3, 38.2],
    approvalStatus: 'pending'
  },
  {
    id: 'emp_004',
    name: 'Noah Ellis',
    email: 'noah.ellis@shadcnstudio.dev',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png',
    avatarFallback: 'NE',
    team: 'Engineering',
    role: 'Engineering Manager',
    days: [
      { status: 'late', hours: 5.9 },
      { status: 'present', hours: 8.4 },
      { status: 'present', hours: 8.8 },
      { status: 'present', hours: 8.0 },
      { status: 'late', hours: 5.8 },
      { status: 'weekend', hours: 0 },
      { status: 'weekend', hours: 0 }
    ],
    targetHours: 35,
    previousWeekHours: 33.3,
    weeklyTrend: [31.7, 32.0, 30.8, 31.7, 30.9, 36.9],
    approvalStatus: 'approved'
  },
  {
    id: 'emp_005',
    name: 'Ava Foster',
    email: 'ava.foster@shadcnstudio.dev',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-81.png',
    avatarFallback: 'AF',
    team: 'Engineering',
    role: 'QA Engineer',
    days: [
      { status: 'present', hours: 8.2 },
      { status: 'absent', hours: 0 },
      { status: 'present', hours: 8.8 },
      { status: 'present', hours: 7.7 },
      { status: 'present', hours: 8.0 },
      { status: 'weekend', hours: 0 },
      { status: 'weekend', hours: 0 }
    ],
    targetHours: 42.5,
    previousWeekHours: 30.8,
    weeklyTrend: [33.4, 31.7, 31.5, 28.8, 32.2, 32.7],
    approvalStatus: 'pending'
  },
  {
    id: 'emp_006',
    name: 'Ethan Grant',
    email: 'ethan.grant@shadcnstudio.dev',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-77.png',
    avatarFallback: 'EG',
    team: 'Engineering',
    role: 'DevOps Engineer',
    days: [
      { status: 'present', hours: 8.2 },
      { status: 'present', hours: 7.9 },
      { status: 'late', hours: 6.9 },
      { status: 'present', hours: 8.5 },
      { status: 'present', hours: 7.8 },
      { status: 'weekend', hours: 0 },
      { status: 'weekend', hours: 0 }
    ],
    targetHours: 40,
    previousWeekHours: 42.0,
    weeklyTrend: [43.7, 40.4, 39.2, 40.9, 40.6, 39.3],
    approvalStatus: 'pending'
  },
  {
    id: 'emp_007',
    name: 'Sophia Hayes',
    email: 'sophia.hayes@shadcnstudio.dev',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-82.png',
    avatarFallback: 'SH',
    team: 'Design',
    role: 'Product Designer',
    days: [
      { status: 'present', hours: 8.9 },
      { status: 'present', hours: 8.4 },
      { status: 'late', hours: 6.6 },
      { status: 'present', hours: 7.8 },
      { status: 'present', hours: 8.2 },
      { status: 'weekend', hours: 0 },
      { status: 'weekend', hours: 0 }
    ],
    targetHours: 42.5,
    previousWeekHours: 39.6,
    weeklyTrend: [38.2, 38.1, 40.0, 38.2, 40.1, 39.9],
    approvalStatus: 'approved'
  },
  {
    id: 'emp_008',
    name: 'Mason Ingram',
    email: 'mason.ingram@shadcnstudio.dev',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-78.png',
    avatarFallback: 'MI',
    team: 'Design',
    role: 'UX Researcher',
    days: [
      { status: 'late', hours: 6.1 },
      { status: 'present', hours: 7.8 },
      { status: 'present', hours: 9.0 },
      { status: 'present', hours: 8.3 },
      { status: 'late', hours: 5.6 },
      { status: 'weekend', hours: 0 },
      { status: 'weekend', hours: 0 }
    ],
    targetHours: 35,
    previousWeekHours: 39.7,
    weeklyTrend: [37.6, 37.7, 40.8, 40.3, 39.0, 36.8],
    approvalStatus: 'pending'
  },
  {
    id: 'emp_009',
    name: 'Isabella Jensen',
    email: 'isabella.jensen@shadcnstudio.dev',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png',
    avatarFallback: 'IJ',
    team: 'Design',
    role: 'Design Lead',
    days: [
      { status: 'late', hours: 7.0 },
      { status: 'present', hours: 8.3 },
      { status: 'present', hours: 9.0 },
      { status: 'present', hours: 8.8 },
      { status: 'late', hours: 5.5 },
      { status: 'weekend', hours: 0 },
      { status: 'weekend', hours: 0 }
    ],
    targetHours: 42.5,
    previousWeekHours: 35.5,
    weeklyTrend: [37.8, 37.0, 37.1, 34.5, 34.3, 38.6],
    approvalStatus: 'pending'
  },
  {
    id: 'emp_010',
    name: 'Lucas Kelly',
    email: 'lucas.kelly@shadcnstudio.dev',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png',
    avatarFallback: 'LK',
    team: 'Design',
    role: 'Visual Designer',
    days: [
      { status: 'present', hours: 8.2 },
      { status: 'present', hours: 8.9 },
      { status: 'late', hours: 6.8 },
      { status: 'present', hours: 7.9 },
      { status: 'present', hours: 8.3 },
      { status: 'weekend', hours: 0 },
      { status: 'weekend', hours: 0 }
    ],
    targetHours: 37.5,
    previousWeekHours: 40.2,
    weeklyTrend: [37.8, 41.0, 42.3, 40.2, 38.4, 40.1],
    approvalStatus: 'approved'
  },
  {
    id: 'emp_011',
    name: 'Mia Lambert',
    email: 'mia.lambert@shadcnstudio.dev',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-85.png',
    avatarFallback: 'ML',
    team: 'Sales',
    role: 'Account Executive',
    days: [
      { status: 'present', hours: 8.6 },
      { status: 'absent', hours: 0 },
      { status: 'present', hours: 8.3 },
      { status: 'present', hours: 8.7 },
      { status: 'present', hours: 8.3 },
      { status: 'weekend', hours: 0 },
      { status: 'weekend', hours: 0 }
    ],
    targetHours: 35,
    previousWeekHours: 34.7,
    weeklyTrend: [34.6, 32.4, 33.9, 37.6, 36.5, 33.9],
    approvalStatus: 'pending'
  },
  {
    id: 'emp_012',
    name: 'James Morgan',
    email: 'james.morgan@shadcnstudio.dev',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-83.png',
    avatarFallback: 'JM',
    team: 'Sales',
    role: 'Sales Manager',
    days: [
      { status: 'present', hours: 7.6 },
      { status: 'present', hours: 8.8 },
      { status: 'late', hours: 6.9 },
      { status: 'present', hours: 7.6 },
      { status: 'present', hours: 8.2 },
      { status: 'weekend', hours: 0 },
      { status: 'weekend', hours: 0 }
    ],
    targetHours: 35,
    previousWeekHours: 42.9,
    weeklyTrend: [43.1, 40.7, 43.9, 45.6, 40.9, 39.1],
    approvalStatus: 'pending'
  },
  {
    id: 'emp_013',
    name: 'Amelia Nash',
    email: 'amelia.nash@shadcnstudio.dev',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-86.png',
    avatarFallback: 'AN',
    team: 'Sales',
    role: 'SDR',
    days: [
      { status: 'late', hours: 6.8 },
      { status: 'present', hours: 8.1 },
      { status: 'present', hours: 7.8 },
      { status: 'present', hours: 8.3 },
      { status: 'late', hours: 6.6 },
      { status: 'weekend', hours: 0 },
      { status: 'weekend', hours: 0 }
    ],
    targetHours: 37.5,
    previousWeekHours: 39.3,
    weeklyTrend: [38.7, 40.3, 38.5, 41.7, 39.0, 37.6],
    approvalStatus: 'approved'
  },
  {
    id: 'emp_014',
    name: 'Benjamin Ortiz',
    email: 'benjamin.ortiz@shadcnstudio.dev',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-88.png',
    avatarFallback: 'BO',
    team: 'Sales',
    role: 'Account Executive',
    days: [
      { status: 'present', hours: 7.8 },
      { status: 'present', hours: 8.0 },
      { status: 'late', hours: 6.4 },
      { status: 'present', hours: 7.8 },
      { status: 'present', hours: 7.8 },
      { status: 'weekend', hours: 0 },
      { status: 'weekend', hours: 0 }
    ],
    targetHours: 35,
    previousWeekHours: 39.5,
    weeklyTrend: [36.9, 36.9, 36.7, 38.5, 39.6, 37.8],
    approvalStatus: 'pending'
  },
  {
    id: 'emp_015',
    name: 'Harper Parker',
    email: 'harper.parker@shadcnstudio.dev',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-87.png',
    avatarFallback: 'HP',
    team: 'Sales',
    role: 'Sales Director',
    days: [
      { status: 'present', hours: 8.5 },
      { status: 'absent', hours: 0 },
      { status: 'present', hours: 7.8 },
      { status: 'present', hours: 7.7 },
      { status: 'present', hours: 8.9 },
      { status: 'weekend', hours: 0 },
      { status: 'weekend', hours: 0 }
    ],
    targetHours: 40,
    previousWeekHours: 33.5,
    weeklyTrend: [32.0, 33.3, 32.9, 31.1, 34.5, 32.9],
    approvalStatus: 'pending'
  },
  {
    id: 'emp_016',
    name: 'Henry Quinn',
    email: 'henry.quinn@shadcnstudio.dev',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-89.png',
    avatarFallback: 'HQ',
    team: 'Support',
    role: 'Support Specialist',
    days: [
      { status: 'present', hours: 8.1 },
      { status: 'absent', hours: 0 },
      { status: 'present', hours: 8.2 },
      { status: 'present', hours: 8.6 },
      { status: 'present', hours: 8.5 },
      { status: 'weekend', hours: 0 },
      { status: 'weekend', hours: 0 }
    ],
    targetHours: 42.5,
    previousWeekHours: 30.2,
    weeklyTrend: [29.6, 29.2, 32.4, 28.7, 28.3, 33.4],
    approvalStatus: 'approved'
  },
  {
    id: 'emp_017',
    name: 'Evelyn Reyes',
    email: 'evelyn.reyes@shadcnstudio.dev',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-91.png',
    avatarFallback: 'ER',
    team: 'Support',
    role: 'Support Lead',
    days: [
      { status: 'present', hours: 7.7 },
      { status: 'present', hours: 7.8 },
      { status: 'present', hours: 8.2 },
      { status: 'leave', hours: 0 },
      { status: 'present', hours: 8.8 },
      { status: 'weekend', hours: 0 },
      { status: 'weekend', hours: 0 }
    ],
    targetHours: 35,
    previousWeekHours: 32.0,
    weeklyTrend: [34.2, 32.3, 29.3, 35.0, 34.0, 32.5],
    approvalStatus: 'pending'
  },
  {
    id: 'emp_018',
    name: 'Alexander Stone',
    email: 'alexander.stone@shadcnstudio.dev',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-90.png',
    avatarFallback: 'AS',
    team: 'Support',
    role: 'Customer Success Manager',
    days: [
      { status: 'present', hours: 8.9 },
      { status: 'present', hours: 8.8 },
      { status: 'present', hours: 7.7 },
      { status: 'present', hours: 8.2 },
      { status: 'present', hours: 7.8 },
      { status: 'weekend', hours: 0 },
      { status: 'weekend', hours: 0 }
    ],
    targetHours: 40,
    previousWeekHours: 44.6,
    weeklyTrend: [42.6, 41.6, 43.9, 47.2, 46.3, 41.4],
    approvalStatus: 'pending'
  },
  {
    id: 'emp_019',
    name: 'Abigail Turner',
    email: 'abigail.turner@shadcnstudio.dev',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-92.png',
    avatarFallback: 'AT',
    team: 'Support',
    role: 'Support Specialist',
    days: [
      { status: 'present', hours: 8.1 },
      { status: 'absent', hours: 0 },
      { status: 'present', hours: 8.9 },
      { status: 'present', hours: 9.0 },
      { status: 'present', hours: 8.3 },
      { status: 'weekend', hours: 0 },
      { status: 'weekend', hours: 0 }
    ],
    targetHours: 42.5,
    previousWeekHours: 34.2,
    weeklyTrend: [32.3, 32.5, 31.6, 35.6, 31.6, 34.3],
    approvalStatus: 'approved'
  },
  {
    id: 'emp_020',
    name: 'Daniel Vance',
    email: 'daniel.vance@shadcnstudio.dev',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-93.png',
    avatarFallback: 'DV',
    team: 'Marketing',
    role: 'Marketing Manager',
    days: [
      { status: 'present', hours: 7.6 },
      { status: 'absent', hours: 0 },
      { status: 'present', hours: 8.4 },
      { status: 'present', hours: 8.3 },
      { status: 'present', hours: 8.8 },
      { status: 'weekend', hours: 0 },
      { status: 'weekend', hours: 0 }
    ],
    targetHours: 37.5,
    previousWeekHours: 29.6,
    weeklyTrend: [29.6, 31.7, 27.0, 27.0, 31.8, 33.1],
    approvalStatus: 'pending'
  },
  {
    id: 'emp_021',
    name: 'Ella Walsh',
    email: 'ella.walsh@shadcnstudio.dev',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
    avatarFallback: 'EW',
    team: 'Marketing',
    role: 'Content Strategist',
    days: [
      { status: 'present', hours: 7.7 },
      { status: 'present', hours: 8.8 },
      { status: 'present', hours: 7.9 },
      { status: 'leave', hours: 0 },
      { status: 'present', hours: 8.4 },
      { status: 'weekend', hours: 0 },
      { status: 'weekend', hours: 0 }
    ],
    targetHours: 40,
    previousWeekHours: 29.5,
    weeklyTrend: [30.4, 29.9, 28.4, 28.1, 30.5, 32.8],
    approvalStatus: 'pending'
  },
  {
    id: 'emp_022',
    name: 'Jackson Yates',
    email: 'jackson.yates@shadcnstudio.dev',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png',
    avatarFallback: 'JY',
    team: 'Marketing',
    role: 'Growth Marketer',
    days: [
      { status: 'present', hours: 7.9 },
      { status: 'absent', hours: 0 },
      { status: 'present', hours: 8.1 },
      { status: 'present', hours: 8.5 },
      { status: 'present', hours: 7.9 },
      { status: 'weekend', hours: 0 },
      { status: 'weekend', hours: 0 }
    ],
    targetHours: 40,
    previousWeekHours: 35.8,
    weeklyTrend: [38.4, 32.9, 36.5, 36.2, 33.4, 32.4],
    approvalStatus: 'approved'
  },
  {
    id: 'emp_023',
    name: 'Scarlett Zimmerman',
    email: 'scarlett.zimmerman@shadcnstudio.dev',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png',
    avatarFallback: 'SZ',
    team: 'Marketing',
    role: 'Marketing Manager',
    days: [
      { status: 'late', hours: 5.8 },
      { status: 'present', hours: 7.9 },
      { status: 'present', hours: 8.9 },
      { status: 'present', hours: 8.8 },
      { status: 'late', hours: 6.8 },
      { status: 'weekend', hours: 0 },
      { status: 'weekend', hours: 0 }
    ],
    targetHours: 40,
    previousWeekHours: 36.5,
    weeklyTrend: [36.1, 36.8, 35.3, 39.4, 38.3, 38.2],
    approvalStatus: 'pending'
  }
]

const monday = (() => {
  const now = new Date()
  const dayIndex = (now.getDay() + 6) % 7

  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayIndex)

  return start
})()

const weekDates = Array.from({ length: 7 }, (_, index) => {
  const date = new Date(monday)

  date.setDate(monday.getDate() + index)

  return date.toISOString().slice(0, 10)
})

const hashSeedId = (id: string) => id.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0)

const employeeData: Employee[] = employeeSeeds.map(seed => {
  const leaveAllowance = 20
  const weeklyLeaveCount = seed.days.filter(day => day.status === 'leave').length
  const leaveUsed = Math.min(leaveAllowance, 3 + (hashSeedId(seed.id) % 15) + weeklyLeaveCount)

  return {
    id: seed.id,
    name: seed.name,
    email: seed.email,
    avatar: seed.avatar,
    avatarFallback: seed.avatarFallback,
    team: seed.team,
    role: seed.role,
    days: seed.days.map((day, index) => ({ date: weekDates[index], hours: day.hours, status: day.status })),
    targetHours: seed.targetHours,
    previousWeekHours: seed.previousWeekHours,
    weeklyTrend: seed.weeklyTrend,
    approvalStatus: seed.approvalStatus,
    leaveAllowance,
    leaveUsed
  }
})

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full rounded-lg py-0'>
          <EmployeeDatatable data={employeeData} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
