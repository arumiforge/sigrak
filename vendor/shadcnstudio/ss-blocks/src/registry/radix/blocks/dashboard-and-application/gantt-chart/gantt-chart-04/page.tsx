// Component Imports
import GanttChart04 from '@/components/shadcn-studio/blocks/gantt-chart-04/gantt-chart-04'

// Type Imports
import type {
  GanttOwner,
  GanttPhase,
  GanttStep
} from '@/components/shadcn-studio/blocks/gantt-chart-04/gantt-chart-04'

const AVATAR = (id: number) => `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${id}.png`

const phases: GanttPhase[] = [
  { id: 'phase-planning', name: 'Planning', code: 'REL-01' },
  { id: 'phase-build', name: 'Build', code: 'REL-02' },
  { id: 'phase-quality', name: 'Quality', code: 'REL-03' },
  { id: 'phase-launch', name: 'Launch', code: 'REL-04' }
]

const owners: GanttOwner[] = [
  { id: 'owner-1', name: 'Ravi Shah', role: 'Engineering Lead', avatar: AVATAR(93), initials: 'RS' },
  { id: 'owner-2', name: 'Maya Chen', role: 'Frontend Engineer', avatar: AVATAR(92), initials: 'MC' },
  { id: 'owner-3', name: 'Omar Faye', role: 'DevOps Engineer', avatar: AVATAR(78), initials: 'OF' },
  { id: 'owner-4', name: 'Nora Diaz', role: 'Product Designer', avatar: AVATAR(84), initials: 'ND' },
  { id: 'owner-5', name: 'Priya Patel', role: 'QA Engineer', avatar: AVATAR(85), initials: 'PP' },
  { id: 'owner-6', name: 'Sana Qureshi', role: 'Product Manager', avatar: AVATAR(76), initials: 'SQ' }
]

const now = new Date()
const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
const D = (day: number) => `${monthPrefix}-${String(Math.min(Math.max(day, 1), 28)).padStart(2, '0')}`

const steps: GanttStep[] = [
  {
    id: 'step-1',
    phaseId: 'phase-planning',
    ownerId: 'owner-6',
    name: 'Scope & requirements',
    kind: 'task',
    status: 'completed',
    startDate: D(2),
    endDate: D(4),
    progress: 100,
    dependsOn: []
  },
  {
    id: 'step-2',
    phaseId: 'phase-planning',
    ownerId: 'owner-1',
    name: 'Architecture review',
    kind: 'task',
    status: 'completed',
    startDate: D(5),
    endDate: D(7),
    progress: 100,
    dependsOn: ['step-1']
  },
  {
    id: 'step-3',
    phaseId: 'phase-planning',
    ownerId: 'owner-4',
    name: 'Design handoff',
    kind: 'task',
    status: 'completed',
    startDate: D(5),
    endDate: D(8),
    progress: 100,
    dependsOn: ['step-1']
  },
  {
    id: 'step-4',
    phaseId: 'phase-planning',
    ownerId: 'owner-6',
    name: 'Kickoff',
    kind: 'milestone',
    status: 'completed',
    startDate: D(9),
    endDate: D(9),
    progress: 100,
    dependsOn: ['step-2', 'step-3']
  },
  {
    id: 'step-5',
    phaseId: 'phase-build',
    ownerId: 'owner-1',
    name: 'API foundation',
    kind: 'task',
    status: 'in-progress',
    startDate: D(10),
    endDate: D(14),
    progress: 70,
    dependsOn: ['step-4']
  },
  {
    id: 'step-6',
    phaseId: 'phase-build',
    ownerId: 'owner-2',
    name: 'Web client',
    kind: 'task',
    status: 'in-progress',
    startDate: D(10),
    endDate: D(16),
    progress: 45,
    dependsOn: ['step-4']
  },
  {
    id: 'step-7',
    phaseId: 'phase-build',
    ownerId: 'owner-3',
    name: 'Integrations',
    kind: 'task',
    status: 'at-risk',
    startDate: D(15),
    endDate: D(19),
    progress: 20,
    dependsOn: ['step-5']
  },
  {
    id: 'step-9',
    phaseId: 'phase-build',
    ownerId: 'owner-3',
    name: 'Performance tuning',
    kind: 'task',
    status: 'in-progress',
    startDate: D(15),
    endDate: D(18),
    progress: 30,
    dependsOn: ['step-5']
  },
  {
    id: 'step-8',
    phaseId: 'phase-build',
    ownerId: 'owner-1',
    name: 'Feature freeze',
    kind: 'milestone',
    status: 'queued',
    startDate: D(20),
    endDate: D(20),
    progress: 0,
    dependsOn: ['step-6', 'step-7', 'step-9']
  },
  {
    id: 'step-10',
    phaseId: 'phase-quality',
    ownerId: 'owner-5',
    name: 'Regression suite',
    kind: 'task',
    status: 'queued',
    startDate: D(21),
    endDate: D(23),
    progress: 0,
    dependsOn: ['step-8']
  },
  {
    id: 'step-11',
    phaseId: 'phase-quality',
    ownerId: 'owner-3',
    name: 'Security audit',
    kind: 'task',
    status: 'blocked',
    startDate: D(21),
    endDate: D(24),
    progress: 0,
    dependsOn: ['step-8'],
    note: 'Waiting on the external vendor to share the penetration test scope.'
  },
  {
    id: 'step-12',
    phaseId: 'phase-quality',
    ownerId: 'owner-5',
    name: 'QA sign-off',
    kind: 'milestone',
    status: 'queued',
    startDate: D(25),
    endDate: D(25),
    progress: 0,
    dependsOn: ['step-10', 'step-11']
  },
  {
    id: 'step-13',
    phaseId: 'phase-launch',
    ownerId: 'owner-3',
    name: 'Staged rollout',
    kind: 'task',
    status: 'queued',
    startDate: D(26),
    endDate: D(27),
    progress: 0,
    dependsOn: ['step-12']
  },
  {
    id: 'step-14',
    phaseId: 'phase-launch',
    ownerId: 'owner-6',
    name: 'General availability',
    kind: 'milestone',
    status: 'queued',
    startDate: D(28),
    endDate: D(28),
    progress: 0,
    dependsOn: ['step-13']
  }
]

const GanttChart04Page = () => {
  return <GanttChart04 phases={phases} owners={owners} steps={steps} />
}

export default GanttChart04Page
