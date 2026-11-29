import { Card } from '@/components/ui/card'

import StatusBoard, {
  type Item
} from '@/components/shadcn-studio/blocks/datatable-drag-and-drop-04/datatable-drag-and-drop-04'

const boardItems: Item[] = [
  {
    id: 'tsk-101',
    title: 'Checkout flow redesign',
    assignee: 'Ava Brooks',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
    priority: 'P0',
    due: 'Oct 9',
    dueDate: '2026-10-09',
    overdue: true,
    effort: 5,
    status: 'todo'
  },
  {
    id: 'tsk-102',
    title: 'Team invite email copy',
    assignee: 'Jonas Weber',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png',
    priority: 'P2',
    due: 'Oct 14',
    dueDate: '2026-10-14',
    effort: 2,
    status: 'todo'
  },
  {
    id: 'tsk-103',
    title: 'Audit log export API',
    assignee: 'Marcus Lee',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png',
    priority: 'P1',
    due: 'Oct 12',
    dueDate: '2026-10-12',
    effort: 8,
    status: 'todo'
  },
  {
    id: 'tsk-104',
    title: 'Onboarding checklist',
    assignee: 'Sofia Marin',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png',
    priority: 'P2',
    due: 'Oct 16',
    dueDate: '2026-10-16',
    effort: 3,
    status: 'todo'
  },
  {
    id: 'tsk-105',
    title: 'Dark mode token audit',
    assignee: 'Hana Sato',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-82.png',
    priority: 'P3',
    due: 'Oct 20',
    dueDate: '2026-10-20',
    effort: 2,
    status: 'todo'
  },
  {
    id: 'tsk-106',
    title: 'SSO provider setup',
    assignee: 'Noor Haddad',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png',
    priority: 'P1',
    due: 'Oct 8',
    dueDate: '2026-10-08',
    overdue: true,
    effort: 8,
    status: 'progress'
  },
  {
    id: 'tsk-107',
    title: 'Invoice PDF branding',
    assignee: 'Elif Demir',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-85.png',
    priority: 'P2',
    due: 'Oct 13',
    dueDate: '2026-10-13',
    effort: 5,
    status: 'progress'
  },
  {
    id: 'tsk-108',
    title: 'Webhook retry queue',
    assignee: 'Leo Grant',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-77.png',
    priority: 'P0',
    due: 'Oct 10',
    dueDate: '2026-10-10',
    overdue: true,
    effort: 13,
    status: 'progress'
  },
  {
    id: 'tsk-109',
    title: 'Search relevance tuning',
    assignee: 'Yuki Tanaka',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-87.png',
    priority: 'P2',
    due: 'Oct 18',
    dueDate: '2026-10-18',
    effort: 5,
    status: 'progress'
  },
  {
    id: 'tsk-110',
    title: 'Login rate limiting',
    assignee: 'Ruth Adeyemi',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-91.png',
    priority: 'P1',
    due: 'Oct 7',
    dueDate: '2026-10-07',
    effort: 3,
    status: 'done'
  },
  {
    id: 'tsk-111',
    title: 'Pricing page A/B test',
    assignee: 'Omar Haddad',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png',
    priority: 'P3',
    due: 'Oct 4',
    dueDate: '2026-10-04',
    effort: 2,
    status: 'done'
  },
  {
    id: 'tsk-112',
    title: 'Status page widget',
    assignee: 'Ben Okafor',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-78.png',
    priority: 'P2',
    due: 'Oct 3',
    dueDate: '2026-10-03',
    effort: 5,
    status: 'done'
  },
  {
    id: 'tsk-113',
    title: 'Export CSV encoding fix',
    assignee: 'Ava Brooks',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
    priority: 'P1',
    due: 'Oct 2',
    dueDate: '2026-10-02',
    effort: 1,
    status: 'done'
  },
  {
    id: 'tsk-114',
    title: 'Calendar sync retries',
    assignee: 'Jonas Weber',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png',
    priority: 'P2',
    due: 'Oct 1',
    dueDate: '2026-10-01',
    effort: 3,
    status: 'done'
  }
]

const StatusBoardPreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full py-0'>
          <StatusBoard data={boardItems} />
        </Card>
      </div>
    </div>
  )
}

export default StatusBoardPreview
