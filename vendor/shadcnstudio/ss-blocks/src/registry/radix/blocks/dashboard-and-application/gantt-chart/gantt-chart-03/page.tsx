// Component Imports
import GanttChart03 from '@/components/shadcn-studio/blocks/gantt-chart-03/gantt-chart-03'

// Type Imports
import type {
  GanttBooking,
  GanttResource,
  GanttSquad
} from '@/components/shadcn-studio/blocks/gantt-chart-03/gantt-chart-03'

const AVATAR = (id: number) => `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${id}.png`

const squads: GanttSquad[] = [
  { id: 'squad-engineering', name: 'Engineering', leadId: 'resource-1' },
  { id: 'squad-design', name: 'Design', leadId: 'resource-4' },
  { id: 'squad-product', name: 'Product', leadId: 'resource-7' }
]

const resources: GanttResource[] = [
  {
    id: 'resource-1',
    squadId: 'squad-engineering',
    name: 'Ravi Shah',
    role: 'Senior Backend Engineer',
    avatar: AVATAR(93),
    initials: 'RS',
    capacity: 100
  },
  {
    id: 'resource-2',
    squadId: 'squad-engineering',
    name: 'Maya Chen',
    role: 'Frontend Engineer',
    avatar: AVATAR(92),
    initials: 'MC',
    capacity: 100
  },
  {
    id: 'resource-3',
    squadId: 'squad-engineering',
    name: 'Omar Faye',
    role: 'DevOps Engineer',
    avatar: AVATAR(78),
    initials: 'OF',
    capacity: 80
  },
  {
    id: 'resource-4',
    squadId: 'squad-design',
    name: 'Nora Diaz',
    role: 'Product Designer',
    avatar: AVATAR(84),
    initials: 'ND',
    capacity: 100
  },
  {
    id: 'resource-5',
    squadId: 'squad-design',
    name: 'Priya Patel',
    role: 'UX Researcher',
    avatar: AVATAR(85),
    initials: 'PP',
    capacity: 60
  },
  {
    id: 'resource-6',
    squadId: 'squad-design',
    name: 'Theo Park',
    role: 'Design Systems Engineer',
    avatar: AVATAR(89),
    initials: 'TP',
    capacity: 80
  },
  {
    id: 'resource-7',
    squadId: 'squad-product',
    name: 'Sana Qureshi',
    role: 'Product Manager',
    avatar: AVATAR(76),
    initials: 'SQ',
    capacity: 100
  },
  {
    id: 'resource-8',
    squadId: 'squad-product',
    name: 'Devin Okoye',
    role: 'Business Analyst',
    avatar: AVATAR(74),
    initials: 'DO',
    capacity: 80
  }
]

const now = new Date()
const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
const D = (day: number) => `${monthPrefix}-${String(Math.min(Math.max(day, 1), 28)).padStart(2, '0')}`

const bookings: GanttBooking[] = [
  {
    id: 'booking-1',
    resourceId: 'resource-1',
    title: 'Technical Interview — Backend Role',
    client: 'Candidate: Alex Kim',
    workstream: 'discovery',
    priority: 'high',
    stage: 'tentative',
    load: 35,
    startDate: D(2),
    dueDate: D(4)
  },
  {
    id: 'booking-2',
    resourceId: 'resource-1',
    title: 'Pairing Session — Auth Module',
    client: 'Internal',
    workstream: 'build',
    priority: 'high',
    stage: 'at-risk',
    load: 35,
    startDate: D(16),
    dueDate: D(19)
  },
  {
    id: 'booking-3',
    resourceId: 'resource-2',
    title: 'System Design Review',
    client: 'Internal',
    workstream: 'design',
    priority: 'medium',
    stage: 'tentative',
    load: 30,
    startDate: D(5),
    dueDate: D(6)
  },
  {
    id: 'booking-4',
    resourceId: 'resource-2',
    title: 'Bug Triage Sync',
    client: 'Internal',
    workstream: 'build',
    priority: 'low',
    stage: 'tentative',
    load: 20,
    startDate: D(8),
    dueDate: D(15)
  },
  {
    id: 'booking-5',
    resourceId: 'resource-2',
    title: 'Client Demo Call',
    client: 'Northwind Retail',
    workstream: 'launch',
    priority: 'medium',
    stage: 'tentative',
    load: 30,
    startDate: D(22),
    dueDate: D(23)
  },
  {
    id: 'booking-6',
    resourceId: 'resource-3',
    title: 'Architecture Review',
    client: 'Meridian Logistics',
    workstream: 'build',
    priority: 'medium',
    stage: 'tentative',
    load: 40,
    startDate: D(9),
    dueDate: D(11)
  },
  {
    id: 'booking-7',
    resourceId: 'resource-3',
    title: 'On-call Handover',
    client: 'Internal',
    workstream: 'build',
    priority: 'low',
    stage: 'confirmed',
    load: 20,
    startDate: D(24),
    dueDate: D(25)
  },
  {
    id: 'booking-8',
    resourceId: 'resource-4',
    title: 'Design Crit',
    client: 'Internal',
    workstream: 'design',
    priority: 'medium',
    stage: 'tentative',
    load: 20,
    startDate: D(3),
    dueDate: D(3)
  },
  {
    id: 'booking-9',
    resourceId: 'resource-4',
    title: 'UX Research Interview',
    client: 'Kestrel Health',
    workstream: 'discovery',
    priority: 'high',
    stage: 'tentative',
    load: 40,
    startDate: D(16),
    dueDate: D(17)
  },
  {
    id: 'booking-10',
    resourceId: 'resource-4',
    title: 'Stakeholder Check-in',
    client: 'Northwind Retail',
    workstream: 'discovery',
    priority: 'medium',
    stage: 'tentative',
    load: 20,
    startDate: D(26),
    dueDate: D(26)
  },
  {
    id: 'booking-11',
    resourceId: 'resource-5',
    title: 'Usability Testing Session',
    client: 'Kestrel Health',
    workstream: 'discovery',
    priority: 'medium',
    stage: 'tentative',
    load: 40,
    startDate: D(10),
    dueDate: D(12)
  },
  {
    id: 'booking-12',
    resourceId: 'resource-5',
    title: 'Design Systems Sync',
    client: 'Internal',
    workstream: 'build',
    priority: 'low',
    stage: 'confirmed',
    load: 20,
    startDate: D(18),
    dueDate: D(18)
  },
  {
    id: 'booking-13',
    resourceId: 'resource-6',
    title: 'Component Library Review',
    client: 'Internal',
    workstream: 'build',
    priority: 'high',
    stage: 'at-risk',
    load: 50,
    startDate: D(4),
    dueDate: D(6)
  },
  {
    id: 'booking-14',
    resourceId: 'resource-6',
    title: 'Design Handoff',
    client: 'Northwind Retail',
    workstream: 'design',
    priority: 'medium',
    stage: 'tentative',
    load: 30,
    startDate: D(23),
    dueDate: D(24)
  },
  {
    id: 'booking-15',
    resourceId: 'resource-7',
    title: 'Onboarding Walkthrough',
    client: 'New Hire: Jordan Lee',
    workstream: 'discovery',
    priority: 'medium',
    stage: 'tentative',
    load: 30,
    startDate: D(8),
    dueDate: D(9)
  },
  {
    id: 'booking-16',
    resourceId: 'resource-7',
    title: 'Roadmap Planning',
    client: 'Internal',
    workstream: 'launch',
    priority: 'high',
    stage: 'tentative',
    load: 40,
    startDate: D(15),
    dueDate: D(16)
  },
  {
    id: 'booking-17',
    resourceId: 'resource-8',
    title: 'Metrics Review',
    client: 'Internal',
    workstream: 'discovery',
    priority: 'low',
    stage: 'tentative',
    load: 30,
    startDate: D(11),
    dueDate: D(12)
  },
  {
    id: 'booking-18',
    resourceId: 'resource-8',
    title: 'Stakeholder Sync',
    client: 'Meridian Logistics',
    workstream: 'build',
    priority: 'medium',
    stage: 'confirmed',
    load: 30,
    startDate: D(25),
    dueDate: D(25)
  }
]

const GanttChart03Page = () => {
  return <GanttChart03 squads={squads} resources={resources} bookings={bookings} />
}

export default GanttChart03Page
