// Component Imports
import GanttChart02 from '@/components/shadcn-studio/blocks/gantt-chart-02/gantt-chart-02'

// Type Imports
import type { GanttTask, GanttUser } from '@/components/shadcn-studio/blocks/gantt-chart-02/gantt-chart-02'

const AVATAR = (id: number) => `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${id}.png`

const users: GanttUser[] = [
  { id: 'user-1', name: 'Leo Grant', avatar: AVATAR(90), initials: 'LG' },
  { id: 'user-2', name: 'Maya Chen', avatar: AVATAR(76), initials: 'MC' },
  { id: 'user-3', name: 'Ravi Shah', avatar: AVATAR(93), initials: 'RS' },
  { id: 'user-4', name: 'Nora Diaz', avatar: AVATAR(92), initials: 'ND' },
  { id: 'user-5', name: 'Omar Faye', avatar: AVATAR(89), initials: 'OF' }
]

const tasks: GanttTask[] = [
  {
    id: 'task-1',
    parentId: null,
    title: 'Access rules',
    status: 'in-progress',
    priority: 'high',
    assigneeIds: ['user-1'],
    dependsOn: [],
    startDate: '2026-07-15',
    dueDate: '2026-07-19',
    progress: 55,
    color: 'blue'
  },
  {
    id: 'task-2',
    parentId: null,
    title: 'Login redirect',
    status: 'done',
    priority: 'medium',
    assigneeIds: ['user-2'],
    dependsOn: [],
    startDate: '2026-07-06',
    dueDate: '2026-07-14',
    progress: 100,
    color: 'green'
  },
  {
    id: 'task-3',
    parentId: null,
    title: 'Mobile crash',
    status: 'in-progress',
    priority: 'urgent',
    assigneeIds: ['user-3', 'user-4'],
    dependsOn: [],
    startDate: '2026-07-20',
    dueDate: '2026-08-10',
    progress: 35,
    color: 'red'
  },
  {
    id: 'task-4',
    parentId: 'task-3',
    title: 'iOS audit',
    status: 'in-progress',
    priority: 'high',
    assigneeIds: ['user-3'],
    dependsOn: [],
    startDate: '2026-07-20',
    dueDate: '2026-07-28',
    progress: 60,
    color: 'red'
  },
  {
    id: 'task-5',
    parentId: 'task-3',
    title: 'Android audit',
    status: 'todo',
    priority: 'medium',
    assigneeIds: ['user-4'],
    dependsOn: ['task-4'],
    startDate: '2026-07-29',
    dueDate: '2026-08-05',
    progress: 0,
    color: 'red'
  },
  {
    id: 'task-6',
    parentId: null,
    title: 'Button truncation',
    status: 'in-review',
    priority: 'low',
    assigneeIds: ['user-2'],
    dependsOn: [],
    startDate: '2026-08-11',
    dueDate: '2026-08-14',
    progress: 90,
    color: 'orange'
  },
  {
    id: 'task-7',
    parentId: null,
    title: 'Offline sync',
    status: 'todo',
    priority: 'medium',
    assigneeIds: ['user-5'],
    dependsOn: ['task-3'],
    startDate: '2026-08-17',
    dueDate: '2026-08-27',
    progress: 0,
    color: 'purple'
  },
  {
    id: 'task-8',
    parentId: null,
    title: 'Payment gateway integration',
    status: 'in-progress',
    priority: 'urgent',
    assigneeIds: ['user-1', 'user-5'],
    dependsOn: [],
    startDate: '2026-08-24',
    dueDate: '2026-09-18',
    progress: 45,
    color: 'indigo'
  },
  {
    id: 'task-9',
    parentId: null,
    title: 'Onboarding revamp',
    status: 'todo',
    priority: 'high',
    assigneeIds: ['user-4'],
    dependsOn: [],
    startDate: '2026-09-07',
    dueDate: '2026-09-25',
    progress: 10,
    color: 'cyan'
  },
  {
    id: 'task-10',
    parentId: null,
    title: 'Analytics dashboard',
    status: 'todo',
    priority: 'none',
    assigneeIds: [],
    dependsOn: ['task-8'],
    startDate: '2026-09-21',
    dueDate: '2026-10-09',
    progress: 0,
    color: 'teal'
  },
  {
    id: 'task-11',
    parentId: null,
    title: 'Design system refresh',
    status: 'in-progress',
    priority: 'high',
    assigneeIds: ['user-2', 'user-4'],
    dependsOn: [],
    startDate: '2026-09-28',
    dueDate: '2026-10-23',
    progress: 20,
    color: 'pink'
  },
  {
    id: 'task-12',
    parentId: 'task-11',
    title: 'Component audit',
    status: 'in-progress',
    priority: 'medium',
    assigneeIds: ['user-2'],
    dependsOn: [],
    startDate: '2026-09-28',
    dueDate: '2026-10-06',
    progress: 40,
    color: 'pink'
  },
  {
    id: 'task-13',
    parentId: 'task-11',
    title: 'Token migration',
    status: 'todo',
    priority: 'medium',
    assigneeIds: ['user-4'],
    dependsOn: ['task-12'],
    startDate: '2026-10-07',
    dueDate: '2026-10-16',
    progress: 0,
    color: 'pink'
  },
  {
    id: 'task-14',
    parentId: 'task-11',
    title: 'Docs update',
    status: 'todo',
    priority: 'low',
    assigneeIds: ['user-2'],
    dependsOn: ['task-13'],
    startDate: '2026-10-17',
    dueDate: '2026-10-23',
    progress: 0,
    color: 'pink'
  },
  {
    id: 'task-15',
    parentId: null,
    title: 'Launch checklist',
    status: 'todo',
    priority: 'urgent',
    assigneeIds: ['user-1', 'user-3'],
    dependsOn: ['task-8', 'task-10'],
    startDate: '2026-10-26',
    dueDate: '2026-11-13',
    progress: 0,
    color: 'indigo'
  },
  {
    id: 'task-16',
    parentId: 'task-15',
    title: 'Load testing',
    status: 'todo',
    priority: 'high',
    assigneeIds: ['user-3'],
    dependsOn: [],
    startDate: '2026-10-26',
    dueDate: '2026-11-02',
    progress: 0,
    color: 'indigo'
  },
  {
    id: 'task-17',
    parentId: 'task-15',
    title: 'Security review',
    status: 'todo',
    priority: 'urgent',
    assigneeIds: ['user-1'],
    dependsOn: ['task-16'],
    startDate: '2026-11-03',
    dueDate: '2026-11-13',
    progress: 0,
    color: 'indigo'
  },
  {
    id: 'task-18',
    parentId: null,
    title: 'Marketing site refresh',
    status: 'todo',
    priority: 'medium',
    assigneeIds: ['user-5'],
    dependsOn: [],
    startDate: '2026-11-16',
    dueDate: '2026-11-27',
    progress: 0,
    color: 'orange'
  },
  {
    id: 'task-19',
    parentId: null,
    title: 'Customer migration',
    status: 'todo',
    priority: 'low',
    assigneeIds: ['user-4', 'user-5'],
    dependsOn: ['task-15'],
    startDate: '2026-11-30',
    dueDate: '2026-12-11',
    progress: 0,
    color: 'cyan'
  },
  {
    id: 'task-20',
    parentId: null,
    title: 'Post-launch retro',
    status: 'todo',
    priority: 'none',
    assigneeIds: ['user-1', 'user-2', 'user-3'],
    dependsOn: ['task-19'],
    startDate: '2026-12-14',
    dueDate: '2026-12-16',
    progress: 0,
    color: 'green'
  }
]

const GanttChart02Page = () => {
  return <GanttChart02 tasks={tasks} users={users} />
}

export default GanttChart02Page
