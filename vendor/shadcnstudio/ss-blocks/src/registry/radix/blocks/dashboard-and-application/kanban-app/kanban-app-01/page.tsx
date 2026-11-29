// Component Imports
import KanbanApp01 from '@/components/shadcn-studio/blocks/kanban-app-01/kanban-app-01'

// Type Imports
import type { KanbanAppData } from '@/components/shadcn-studio/blocks/kanban-app-01/kanban-app-01'

const AVATAR_BASE_URL = 'https://cdn.shadcnstudio.com/ss-assets/avatar'
const COVER_BASE_URL = 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery'

const teamMembers = [
  { name: 'Alex Johnson', avatar: `${AVATAR_BASE_URL}/avatar-1.png` },
  { name: 'Sarah Chen', avatar: `${AVATAR_BASE_URL}/avatar-2.png` },
  { name: 'Michael Rodriguez', avatar: `${AVATAR_BASE_URL}/avatar-3.png` },
  { name: 'Emma Wilson', avatar: `${AVATAR_BASE_URL}/avatar-4.png` },
  { name: 'David Kim', avatar: `${AVATAR_BASE_URL}/avatar-5.png` },
  { name: 'Aron Thompson', avatar: `${AVATAR_BASE_URL}/avatar-6.png` },
  { name: 'James Brown', avatar: `${AVATAR_BASE_URL}/avatar-7.png` },
  { name: 'Olivia Sparks', avatar: `${AVATAR_BASE_URL}/avatar-8.png` },
  { name: 'Howard Lloyd', avatar: `${AVATAR_BASE_URL}/avatar-9.png` },
  { name: 'Hallie Richards', avatar: `${AVATAR_BASE_URL}/avatar-10.png` }
]

const member = (index: number) => teamMembers[index]

const data: KanbanAppData = {
  teamMembers,
  columns: [
    {
      id: 'backlog',
      title: 'Backlog',
      tasks: [
        {
          id: '1',
          title: 'AI Dashboard Research',
          description: 'Research competitor dashboards and define analytics requirements.',
          priority: 'high',
          image: `${COVER_BASE_URL}/image-58.png`,
          dueDate: 'Jul 05, 2026',
          assignees: [member(0), member(2)]
        },
        {
          id: '2',
          title: 'Create Landing Page Wireframes',
          description: 'Design low-fidelity wireframes for the marketing website.',
          priority: 'medium',
          dueDate: 'Jul 08, 2026',
          assignees: [member(1)]
        },
        {
          id: '3',
          title: 'User Interview Analysis',
          priority: 'low',
          dueDate: 'Jul 12, 2026',
          assignees: [member(7)]
        }
      ]
    },
    {
      id: 'inProgress',
      title: 'In Progress',
      tasks: [
        {
          id: '4',
          title: 'Build Authentication Flow',
          description: 'Implement OAuth, JWT tokens, and protected routes.',
          priority: 'high',
          dueDate: 'Jul 15, 2026',
          assignees: [member(3), member(4)]
        },
        {
          id: '5',
          title: 'Dark Mode Implementation',
          description: 'Create dark theme tokens and update UI components.',
          priority: 'medium',
          image: `${COVER_BASE_URL}/image-59.png`,
          dueDate: 'Jul 18, 2026',
          assignees: [member(5)]
        },
        {
          id: '6',
          title: 'Mobile Responsive Layout',
          priority: 'high',
          dueDate: 'Jul 20, 2026',
          assignees: [member(6)]
        }
      ]
    },
    {
      id: 'done',
      title: 'Done',
      tasks: [
        {
          id: '9',
          title: 'Project Setup',
          priority: 'high',
          dueDate: 'Jun 28, 2026',
          assignees: [member(5), member(6)]
        },
        {
          id: '10',
          title: 'Design System Foundation',
          description: 'Created color palette and reusable components.',
          priority: 'medium',
          dueDate: 'Jun 30, 2026',
          assignees: [member(2), member(3)]
        },
        {
          id: '11',
          title: 'Database Architecture',
          priority: 'high',
          image: `${COVER_BASE_URL}/image-61.png`,
          dueDate: 'Jul 01, 2026',
          assignees: [member(1)]
        }
      ]
    }
  ]
}

const KanbanApp01Page = () => {
  return <KanbanApp01 data={data} />
}

export default KanbanApp01Page
