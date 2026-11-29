// Component Imports
import GanttChart01 from '@/components/shadcn-studio/blocks/gantt-chart-01/gantt-chart-01'

// Type Imports
import type { GanttLead, GanttProject } from '@/components/shadcn-studio/blocks/gantt-chart-01/gantt-chart-01'

const AVATAR = (id: number) => `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${id}.png`

const leads: GanttLead[] = [
  { id: 'user-1', name: 'Alex Turner', avatar: AVATAR(74), initials: 'AT' },
  { id: 'user-2', name: 'Emma Wilson', avatar: AVATAR(76), initials: 'EW' },
  { id: 'user-3', name: 'Raj Patel', avatar: AVATAR(93), initials: 'RP' },
  { id: 'user-4', name: 'Sofia Chen', avatar: AVATAR(92), initials: 'SC' },
  { id: 'user-5', name: 'James Kim', avatar: AVATAR(78), initials: 'JK' }
]

const projects: GanttProject[] = [
  {
    id: 'proj-1',
    name: 'Q3 Sprint',
    status: 'in-progress',
    priority: 'high',
    health: 'on-track',
    icon: 'cube-blue',
    leadId: 'user-1',
    startDate: '2026-06-01',
    targetDate: '2026-09-30',
    issueCount: 24,
    updatedAt: '2026-09-10T12:00:00Z'
  },
  {
    id: 'proj-2',
    name: 'Marketing Campaign',
    status: 'backlog',
    priority: 'medium',
    health: 'no-updates',
    icon: 'cube-orange',
    leadId: 'user-4',
    startDate: '2026-08-01',
    targetDate: '2026-10-15',
    issueCount: 9,
    updatedAt: '2026-08-20T09:00:00Z'
  },
  {
    id: 'proj-3',
    name: 'Infrastructure Upgrade',
    status: 'in-progress',
    priority: 'urgent',
    health: 'at-risk',
    icon: 'cube-red',
    leadId: 'user-3',
    startDate: '2026-07-01',
    targetDate: '2026-09-25',
    issueCount: 15,
    updatedAt: '2026-09-12T14:00:00Z'
  },
  {
    id: 'proj-4',
    name: 'UI Redesign',
    status: 'paused',
    priority: 'medium',
    health: 'no-updates',
    icon: 'cube-purple',
    leadId: 'user-2',
    startDate: '2026-05-01',
    targetDate: '2026-12-01',
    issueCount: 31,
    updatedAt: '2026-08-01T10:00:00Z'
  },
  {
    id: 'proj-5',
    name: 'Authentication Revamp',
    status: 'completed',
    priority: 'high',
    health: 'on-track',
    icon: 'cube-green',
    leadId: 'user-1',
    startDate: '2026-03-15',
    targetDate: '2026-06-30',
    issueCount: 18,
    updatedAt: '2026-06-30T17:00:00Z'
  },
  {
    id: 'proj-6',
    name: 'Mobile App',
    status: 'backlog',
    priority: 'low',
    health: 'no-updates',
    icon: 'cube-teal',
    leadId: null,
    startDate: null,
    targetDate: null,
    issueCount: 4,
    updatedAt: '2026-07-01T09:00:00Z'
  },
  {
    id: 'proj-7',
    name: 'API Gateway Migration',
    status: 'in-progress',
    priority: 'high',
    health: 'off-track',
    icon: 'cube-yellow',
    leadId: 'user-5',
    startDate: '2026-08-10',
    targetDate: '2026-10-05',
    issueCount: 12,
    updatedAt: '2026-09-13T11:00:00Z'
  },
  {
    id: 'proj-8',
    name: 'Customer Portal Revamp',
    status: 'cancelled',
    priority: 'low',
    health: 'no-updates',
    icon: 'cube-pink',
    leadId: 'user-4',
    startDate: '2026-04-01',
    targetDate: '2026-07-01',
    issueCount: 6,
    updatedAt: '2026-07-05T08:00:00Z'
  }
]

const GanttChart01Page = () => {
  return <GanttChart01 projects={projects} leads={leads} />
}

export default GanttChart01Page
