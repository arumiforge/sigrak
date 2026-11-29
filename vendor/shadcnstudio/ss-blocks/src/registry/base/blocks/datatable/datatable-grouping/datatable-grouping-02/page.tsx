import { Card } from '@/components/ui/card'

import CandidatePipeline, {
  type Candidate
} from '@/components/shadcn-studio/blocks/datatable-grouping-02/datatable-grouping-02'

const avatar = (id: number) => `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${id}.png`

const candidates: Candidate[] = [
  {
    id: 'CND-1001',
    name: 'Lena Park',
    role: 'Product Designer',
    source: 'Referral',
    location: 'Berlin',
    department: 'design',
    interviewers: [{ name: 'Hana Kim', avatar: avatar(86) }],
    nextStep: { date: '2026-10-18', type: 'Portfolio review' },
    matchScore: 72,
    stage: 'applied',
    status: 'on-track'
  },
  {
    id: 'CND-1002',
    name: 'Omar Haddad',
    role: 'Frontend Engineer',
    source: 'LinkedIn',
    location: 'Austin',
    department: 'engineering',
    interviewers: [{ name: 'Priya Shah', avatar: avatar(76) }],
    nextStep: { date: '2026-10-15', type: 'Resume review' },
    matchScore: 46,
    stage: 'applied',
    status: 'at-risk'
  },
  {
    id: 'CND-1003',
    name: 'Chloe Martin',
    role: 'Growth Marketer',
    source: 'Careers site',
    location: 'London',
    department: 'marketing',
    interviewers: [{ name: 'Tom Eriksen', avatar: avatar(89) }],
    nextStep: { date: '2026-10-20', type: 'Application triage' },
    matchScore: 58,
    stage: 'applied',
    status: 'on-track'
  },
  {
    id: 'CND-1004',
    name: 'Diego Ruiz',
    role: 'Support Lead',
    source: 'Agency',
    location: 'Remote',
    department: 'support',
    interviewers: [{ name: 'Amelia Wright', avatar: avatar(80) }],
    nextStep: { date: '2026-10-12', type: 'Recruiter call' },
    matchScore: 81,
    stage: 'applied',
    status: 'scheduled'
  },
  {
    id: 'CND-1005',
    name: 'Mina Sato',
    role: 'Account Executive',
    source: 'Referral',
    location: 'Toronto',
    department: 'sales',
    interviewers: [{ name: 'Declan Wu', avatar: avatar(74) }],
    nextStep: { date: '2026-10-14', type: 'Recruiter call' },
    matchScore: 38,
    stage: 'applied',
    status: 'at-risk'
  },
  {
    id: 'CND-1006',
    name: 'Ethan Brooks',
    role: 'Backend Engineer',
    source: 'LinkedIn',
    location: 'Bengaluru',
    department: 'engineering',
    interviewers: [{ name: 'Marco Lidl', avatar: avatar(75) }],
    nextStep: { date: '2026-10-16', type: 'Technical screen' },
    matchScore: 77,
    stage: 'screening',
    status: 'awaiting-feedback'
  },
  {
    id: 'CND-1007',
    name: 'Ines Costa',
    role: 'Brand Designer',
    source: 'Careers site',
    location: 'Singapore',
    department: 'design',
    interviewers: [
      { name: 'Ana Ferreira', avatar: avatar(81) },
      { name: 'Hugo Fischer', avatar: avatar(77) }
    ],
    nextStep: { date: '2026-10-17', type: 'Design challenge' },
    matchScore: 85,
    stage: 'screening',
    status: 'scheduled'
  },
  {
    id: 'CND-1008',
    name: 'Sam Okafor',
    role: 'Content Strategist',
    source: 'Agency',
    location: 'Lisbon',
    department: 'marketing',
    interviewers: [{ name: 'Keira Lawson', avatar: avatar(82) }],
    nextStep: { date: '2026-10-13', type: 'Writing test' },
    matchScore: 62,
    stage: 'screening',
    status: 'at-risk'
  },
  {
    id: 'CND-1009',
    name: 'Hana Lee',
    role: 'Solutions Engineer',
    source: 'Referral',
    location: 'Remote',
    department: 'sales',
    interviewers: [
      { name: 'Theo Chen', avatar: avatar(78) },
      { name: 'Sara Whitfield', avatar: avatar(84) }
    ],
    nextStep: { date: '2026-10-21', type: 'Demo call' },
    matchScore: 54,
    stage: 'screening',
    status: 'on-track'
  },
  {
    id: 'CND-1010',
    name: 'Arjun Mehta',
    role: 'Data Engineer',
    source: 'LinkedIn',
    location: 'New York',
    department: 'engineering',
    interviewers: [
      { name: 'Kenji Mori', avatar: avatar(79) },
      { name: 'Owen Blake', avatar: avatar(83) },
      { name: 'Yuki Tanaka', avatar: avatar(85) }
    ],
    nextStep: { date: '2026-10-22', type: 'System design' },
    matchScore: 88,
    stage: 'interview',
    status: 'scheduled'
  },
  {
    id: 'CND-1011',
    name: 'Rosa Delgado',
    role: 'UX Researcher',
    source: 'Careers site',
    location: 'Berlin',
    department: 'design',
    interviewers: [
      { name: 'Carlos Mendes', avatar: avatar(88) },
      { name: 'Hana Kim', avatar: avatar(86) }
    ],
    nextStep: { date: '2026-10-19', type: 'Panel interview' },
    matchScore: 67,
    stage: 'interview',
    status: 'awaiting-feedback'
  },
  {
    id: 'CND-1012',
    name: 'Noah Fischer',
    role: 'Lifecycle Marketer',
    source: 'Agency',
    location: 'Austin',
    department: 'marketing',
    interviewers: [{ name: 'Tom Eriksen', avatar: avatar(89) }],
    nextStep: { date: '2026-10-23', type: 'Case study' },
    matchScore: 44,
    stage: 'interview',
    status: 'on-track'
  },
  {
    id: 'CND-1013',
    name: 'Yara Nassar',
    role: 'Support Engineer',
    source: 'Referral',
    location: 'London',
    department: 'support',
    interviewers: [
      { name: 'Ruth Adeyemi', avatar: avatar(87) },
      { name: 'Ivan Petrov', avatar: avatar(90) },
      { name: 'Dev Raman', avatar: avatar(93) }
    ],
    nextStep: { date: '2026-10-11', type: 'Final round' },
    matchScore: 71,
    stage: 'interview',
    status: 'at-risk'
  },
  {
    id: 'CND-1014',
    name: 'Liam Carter',
    role: 'Sales Engineer',
    source: 'LinkedIn',
    location: 'Remote',
    department: 'sales',
    interviewers: [{ name: 'Theo Chen', avatar: avatar(78) }],
    nextStep: { date: '2026-10-24', type: 'Technical screen' },
    matchScore: 60,
    stage: 'interview',
    status: 'scheduled'
  },
  {
    id: 'CND-1015',
    name: 'Grace Kim',
    role: 'Staff Product Designer',
    source: 'Careers site',
    location: 'Toronto',
    department: 'design',
    interviewers: [
      { name: 'Priya Shah', avatar: avatar(76) },
      { name: 'Amelia Wright', avatar: avatar(80) }
    ],
    nextStep: { date: '2026-10-10', type: 'Offer call' },
    matchScore: 92,
    stage: 'offer',
    status: 'awaiting-feedback'
  },
  {
    id: 'CND-1016',
    name: 'Felix Wagner',
    role: 'Platform Engineer',
    source: 'Agency',
    location: 'Bengaluru',
    department: 'engineering',
    interviewers: [{ name: 'Declan Wu', avatar: avatar(74) }],
    nextStep: { date: '2026-10-09', type: 'Compensation review' },
    matchScore: 90,
    stage: 'offer',
    status: 'on-track'
  },
  {
    id: 'CND-1017',
    name: 'Tara Singh',
    role: 'Head of Growth',
    source: 'Referral',
    location: 'Singapore',
    department: 'marketing',
    interviewers: [{ name: 'Owen Blake', avatar: avatar(83) }],
    nextStep: { date: '2026-10-25', type: 'Final approval' },
    matchScore: 33,
    stage: 'offer',
    status: 'at-risk'
  },
  {
    id: 'CND-1018',
    name: 'Jonas Berg',
    role: 'Mobile Engineer',
    source: 'LinkedIn',
    location: 'Lisbon',
    department: 'engineering',
    interviewers: [
      { name: 'Marco Lidl', avatar: avatar(75) },
      { name: 'Ana Ferreira', avatar: avatar(81) }
    ],
    nextStep: { date: '2026-10-01', type: 'Start date' },
    matchScore: 95,
    stage: 'hired',
    status: 'offer-accepted'
  },
  {
    id: 'CND-1019',
    name: 'Aisha Bello',
    role: 'Customer Success Manager',
    source: 'Careers site',
    location: 'Remote',
    department: 'support',
    interviewers: [{ name: 'Hugo Fischer', avatar: avatar(77) }],
    nextStep: { date: '2026-10-03', type: 'Start date' },
    matchScore: 79,
    stage: 'hired',
    status: 'offer-accepted'
  },
  {
    id: 'CND-1020',
    name: 'Zoe Laurent',
    role: 'Account Director',
    source: 'Agency',
    location: 'New York',
    department: 'sales',
    interviewers: [
      { name: 'Keira Lawson', avatar: avatar(82) },
      { name: 'Theo Chen', avatar: avatar(78) }
    ],
    nextStep: { date: '2026-10-05', type: 'Start date' },
    matchScore: 89,
    stage: 'hired',
    status: 'offer-accepted'
  }
]

const CandidatePipelinePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full py-0'>
          <CandidatePipeline data={candidates} />
        </Card>
      </div>
    </div>
  )
}

export default CandidatePipelinePreview
