import { Card } from '@/components/ui/card'

import ProjectsDatatable, {
  type Item
} from '@/components/shadcn-studio/blocks/datatable-columns-02/datatable-columns-02'

const avatarUrl = (n: number) => `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${n}.png`

const managers = [
  { name: 'Riley Patel', avatar: avatarUrl(74) },
  { name: 'Alex Morgan', avatar: avatarUrl(79) },
  { name: 'Jamie Chen', avatar: avatarUrl(84) },
  { name: 'Sam Rivera', avatar: avatarUrl(89) }
]

const projectData: Item[] = [
  {
    id: 'proj-01',
    name: 'Website Redesign',
    code: 'PRJ-001',
    category: 'Web',
    lead: { name: 'Ada Lovelace', avatar: avatarUrl(74) },
    tasks: [
      { id: 'task-01-1', name: 'Homepage wireframes', stage: 'done' },
      { id: 'task-01-2', name: 'Design system audit', stage: 'review' },
      { id: 'task-01-3', name: 'SEO migration plan', stage: 'todo' }
    ],
    manager: managers[0],
    status: 'in-progress',
    budget: 42000,
    deadline: '2026-04-15'
  },
  {
    id: 'proj-02',
    name: 'Mobile Banking App',
    code: 'PRJ-002',
    category: 'Mobile',
    lead: { name: 'Brian Chen', avatar: avatarUrl(75) },
    tasks: [
      { id: 'task-02-1', name: 'Biometric login', stage: 'in-progress' },
      { id: 'task-02-2', name: 'Transaction history UI', stage: 'todo' },
      { id: 'task-02-3', name: 'Push notifications', stage: 'todo' },
      { id: 'task-02-4', name: 'App store submission', stage: 'todo' }
    ],
    manager: managers[1],
    status: 'in-progress',
    budget: 128000,
    deadline: '2026-06-01'
  },
  {
    id: 'proj-03',
    name: 'Brand Identity Refresh',
    code: 'PRJ-003',
    category: 'Design',
    lead: { name: 'Carla Diaz', avatar: avatarUrl(76) },
    tasks: [{ id: 'task-03-1', name: 'Logo exploration', stage: 'todo' }],
    manager: managers[2],
    status: 'planning',
    budget: 18000,
    deadline: '2026-05-20'
  },
  {
    id: 'proj-04',
    name: 'Q3 Product Launch Campaign',
    code: 'PRJ-004',
    category: 'Marketing',
    lead: { name: 'David Kim', avatar: avatarUrl(77) },
    tasks: [
      { id: 'task-04-1', name: 'Landing page copy', stage: 'review' },
      { id: 'task-04-2', name: 'Influencer outreach', stage: 'in-progress' },
      { id: 'task-04-3', name: 'Paid social assets', stage: 'todo' }
    ],
    status: 'in-progress',
    budget: 65000,
    deadline: '2026-04-30'
  },
  {
    id: 'proj-05',
    name: 'Cloud Migration',
    code: 'PRJ-005',
    category: 'Infrastructure',
    lead: { name: 'Elena Novak', avatar: avatarUrl(78) },
    tasks: [
      { id: 'task-05-1', name: 'Database replication', stage: 'in-progress' },
      { id: 'task-05-2', name: 'Load balancer setup', stage: 'done' },
      { id: 'task-05-3', name: 'Failover testing', stage: 'todo' }
    ],
    manager: managers[0],
    status: 'in-progress',
    budget: 210000,
    deadline: '2026-08-15'
  },
  {
    id: 'proj-06',
    name: 'Checkout Flow Overhaul',
    code: 'PRJ-006',
    category: 'Web',
    lead: { name: 'Frank Obi', avatar: avatarUrl(79) },
    tasks: [
      { id: 'task-06-1', name: 'A/B test results', stage: 'done' },
      { id: 'task-06-2', name: 'Payment gateway swap', stage: 'done' }
    ],
    manager: managers[1],
    status: 'completed',
    budget: 34000,
    deadline: '2026-02-10'
  },
  {
    id: 'proj-07',
    name: 'iOS Widget Suite',
    code: 'PRJ-007',
    category: 'Mobile',
    lead: { name: 'Grace Park', avatar: avatarUrl(80) },
    tasks: [{ id: 'task-07-1', name: 'Lock screen widgets', stage: 'todo' }],
    manager: managers[2],
    status: 'on-hold',
    budget: 27000
  },
  {
    id: 'proj-08',
    name: 'Design System v2',
    code: 'PRJ-008',
    category: 'Design',
    lead: { name: 'Henry Ford', avatar: avatarUrl(81) },
    tasks: [
      { id: 'task-08-1', name: 'Token audit', stage: 'done' },
      { id: 'task-08-2', name: 'Component library', stage: 'in-progress' },
      { id: 'task-08-3', name: 'Docs site', stage: 'todo' }
    ],
    status: 'in-progress',
    budget: 51000,
    deadline: '2026-05-01'
  },
  {
    id: 'proj-09',
    name: 'Holiday Email Series',
    code: 'PRJ-009',
    category: 'Marketing',
    lead: { name: 'Isla Rossi', avatar: avatarUrl(82) },
    tasks: [{ id: 'task-09-1', name: 'Email templates', stage: 'done' }],
    manager: managers[0],
    status: 'completed',
    budget: 12000,
    deadline: '2026-01-05'
  },
  {
    id: 'proj-10',
    name: 'Kubernetes Cluster Upgrade',
    code: 'PRJ-010',
    category: 'Infrastructure',
    lead: { name: 'Jack Ryan', avatar: avatarUrl(83) },
    tasks: [],
    manager: managers[1],
    status: 'planning',
    budget: 89000,
    deadline: '2026-07-10'
  },
  {
    id: 'proj-11',
    name: 'Customer Portal Revamp',
    code: 'PRJ-011',
    category: 'Web',
    lead: { name: 'Kira Sato', avatar: avatarUrl(84) },
    tasks: [
      { id: 'task-11-1', name: 'Auth rework', stage: 'in-progress' },
      { id: 'task-11-2', name: 'Billing dashboard', stage: 'todo' }
    ],
    manager: managers[2],
    status: 'in-progress',
    budget: 47000,
    deadline: '2026-05-28'
  },
  {
    id: 'proj-12',
    name: 'Android Tablet Layout',
    code: 'PRJ-012',
    category: 'Mobile',
    lead: { name: 'Liam Walsh', avatar: avatarUrl(85) },
    tasks: [{ id: 'task-12-1', name: 'Split-screen support', stage: 'todo' }],
    status: 'cancelled',
    budget: 22000
  },
  {
    id: 'proj-13',
    name: 'Icon Set Expansion',
    code: 'PRJ-013',
    category: 'Design',
    lead: { name: 'Mia Cohen', avatar: avatarUrl(86) },
    tasks: [
      { id: 'task-13-1', name: 'Filled variants', stage: 'done' },
      { id: 'task-13-2', name: 'Duotone variants', stage: 'done' }
    ],
    manager: managers[0],
    status: 'completed',
    budget: 8000,
    deadline: '2026-01-20'
  },
  {
    id: 'proj-14',
    name: 'Partner Co-Marketing Push',
    code: 'PRJ-014',
    category: 'Marketing',
    lead: { name: 'Noah Bright', avatar: avatarUrl(87) },
    tasks: [
      { id: 'task-14-1', name: 'Joint webinar', stage: 'in-progress' },
      { id: 'task-14-2', name: 'Case study', stage: 'todo' }
    ],
    manager: managers[1],
    status: 'in-progress',
    budget: 39000,
    deadline: '2026-04-25'
  },
  {
    id: 'proj-15',
    name: 'Observability Stack',
    code: 'PRJ-015',
    category: 'Infrastructure',
    lead: { name: 'Olivia Stone', avatar: avatarUrl(88) },
    tasks: [
      { id: 'task-15-1', name: 'Tracing rollout', stage: 'review' },
      { id: 'task-15-2', name: 'Alert rules', stage: 'todo' }
    ],
    manager: managers[2],
    status: 'in-progress',
    budget: 76000,
    deadline: '2026-06-15'
  },
  {
    id: 'proj-16',
    name: 'Search Relevance Tuning',
    code: 'PRJ-016',
    category: 'Web',
    lead: { name: 'Marco Reyes', avatar: avatarUrl(89) },
    tasks: [],
    status: 'planning',
    budget: 29000,
    deadline: '2026-06-30'
  },
  {
    id: 'proj-17',
    name: 'Wear OS Companion App',
    code: 'PRJ-017',
    category: 'Mobile',
    lead: { name: 'Keira Lawson', avatar: avatarUrl(90) },
    tasks: [{ id: 'task-17-1', name: 'Heart-rate sync', stage: 'todo' }],
    manager: managers[0],
    status: 'planning',
    budget: 33000,
    deadline: '2026-08-01'
  },
  {
    id: 'proj-18',
    name: 'Illustration Library',
    code: 'PRJ-018',
    category: 'Design',
    lead: { name: 'Theo Chen', avatar: avatarUrl(91) },
    tasks: [{ id: 'task-18-1', name: 'Empty-state set', stage: 'in-progress' }],
    manager: managers[1],
    status: 'in-progress',
    budget: 15000,
    deadline: '2026-04-05'
  },
  {
    id: 'proj-19',
    name: 'Referral Program Launch',
    code: 'PRJ-019',
    category: 'Marketing',
    lead: { name: 'Elena Vargas', avatar: avatarUrl(92) },
    tasks: [{ id: 'task-19-1', name: 'Incentive structure', stage: 'todo' }],
    manager: managers[2],
    status: 'planning',
    budget: 24000,
    deadline: '2026-05-15'
  },
  {
    id: 'proj-20',
    name: 'Zero-downtime Deploys',
    code: 'PRJ-020',
    category: 'Infrastructure',
    lead: { name: 'Aisha Ndiaye', avatar: avatarUrl(93) },
    tasks: [
      { id: 'task-20-1', name: 'Blue-green pipeline', stage: 'done' },
      { id: 'task-20-2', name: 'Rollback automation', stage: 'done' }
    ],
    status: 'completed',
    budget: 58000,
    deadline: '2026-02-28'
  },
  {
    id: 'proj-21',
    name: 'Accessibility Audit',
    code: 'PRJ-021',
    category: 'Web',
    lead: { name: 'Nadia Petrov', avatar: avatarUrl(74) },
    tasks: [
      { id: 'task-21-1', name: 'Screen reader pass', stage: 'in-progress' },
      { id: 'task-21-2', name: 'Contrast fixes', stage: 'todo' }
    ],
    manager: managers[0],
    status: 'in-progress',
    budget: 21000,
    deadline: '2026-04-18'
  },
  {
    id: 'proj-22',
    name: 'Offline Mode',
    code: 'PRJ-022',
    category: 'Mobile',
    lead: { name: 'Chloe Bardot', avatar: avatarUrl(75) },
    tasks: [{ id: 'task-22-1', name: 'Local cache layer', stage: 'todo' }],
    manager: managers[1],
    status: 'on-hold',
    budget: 44000
  },
  {
    id: 'proj-23',
    name: 'Motion Guidelines',
    code: 'PRJ-023',
    category: 'Design',
    lead: { name: 'Oliver Grant', avatar: avatarUrl(76) },
    tasks: [],
    manager: managers[2],
    status: 'planning',
    budget: 11000,
    deadline: '2026-05-10'
  },
  {
    id: 'proj-24',
    name: 'Case Study Video Series',
    code: 'PRJ-024',
    category: 'Marketing',
    lead: { name: 'Daniel Whitfield', avatar: avatarUrl(77) },
    tasks: [
      { id: 'task-24-1', name: 'Script drafts', stage: 'done' },
      { id: 'task-24-2', name: 'Editing pass', stage: 'done' }
    ],
    status: 'completed',
    budget: 19000,
    deadline: '2026-01-30'
  },
  {
    id: 'proj-25',
    name: 'Disaster Recovery Plan',
    code: 'PRJ-025',
    category: 'Infrastructure',
    lead: { name: 'Sara Whitfield', avatar: avatarUrl(78) },
    tasks: [
      { id: 'task-25-1', name: 'Backup verification', stage: 'in-progress' },
      { id: 'task-25-2', name: 'Runbook draft', stage: 'todo' }
    ],
    manager: managers[0],
    status: 'in-progress',
    budget: 96000,
    deadline: '2026-07-22'
  },
  {
    id: 'proj-26',
    name: 'Internal Admin Dashboard',
    code: 'PRJ-026',
    category: 'Web',
    lead: { name: 'Marcus Reid', avatar: avatarUrl(79) },
    tasks: [
      { id: 'task-26-1', name: 'Role permissions', stage: 'review' },
      { id: 'task-26-2', name: 'Audit log view', stage: 'todo' }
    ],
    manager: managers[1],
    status: 'in-progress',
    budget: 37000,
    deadline: '2026-05-05'
  },
  {
    id: 'proj-27',
    name: 'Push Notification Revamp',
    code: 'PRJ-027',
    category: 'Mobile',
    lead: { name: 'Isabella Moreau', avatar: avatarUrl(80) },
    tasks: [],
    manager: managers[2],
    status: 'planning',
    budget: 16000,
    deadline: '2026-06-20'
  },
  {
    id: 'proj-28',
    name: 'Marketing Site Dark Mode',
    code: 'PRJ-028',
    category: 'Design',
    lead: { name: 'Ravi Kapoor', avatar: avatarUrl(81) },
    tasks: [{ id: 'task-28-1', name: 'Theme tokens', stage: 'done' }],
    status: 'completed',
    budget: 9000,
    deadline: '2026-02-14'
  },
  {
    id: 'proj-29',
    name: 'ABM Pilot Program',
    code: 'PRJ-029',
    category: 'Marketing',
    lead: { name: 'Marco Reyes', avatar: avatarUrl(82) },
    tasks: [
      { id: 'task-29-1', name: 'Target account list', stage: 'done' },
      { id: 'task-29-2', name: 'Ad creative', stage: 'in-progress' }
    ],
    manager: managers[0],
    status: 'in-progress',
    budget: 31000,
    deadline: '2026-04-28'
  },
  {
    id: 'proj-30',
    name: 'Edge Caching Rollout',
    code: 'PRJ-030',
    category: 'Infrastructure',
    lead: { name: 'Aisha Ndiaye', avatar: avatarUrl(83) },
    tasks: [{ id: 'task-30-1', name: 'CDN config', stage: 'todo' }],
    manager: managers[1],
    status: 'planning',
    budget: 63000,
    deadline: '2026-08-10'
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full py-0'>
          <ProjectsDatatable data={projectData} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
