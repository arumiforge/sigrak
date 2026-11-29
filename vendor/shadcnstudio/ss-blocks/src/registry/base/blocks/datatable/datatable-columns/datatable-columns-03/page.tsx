import { Card } from '@/components/ui/card'

import TicketQueueDatatable, {
  type Ticket
} from '@/components/shadcn-studio/blocks/datatable-columns-03/datatable-columns-03'

const ticketData: Ticket[] = [
  {
    id: 'TCK-3081',
    subject: 'Payment webhook failing intermittently',
    status: 'escalated',
    priority: 'p0',
    queue: 2,
    queueNote: 'Escalated by customer success',
    lastActivity: '12m ago',
    messages: 34,
    participants: 5,
    slaPct: 96,
    escalationsOpen: 4
  },
  {
    id: 'TCK-3082',
    subject: 'Cannot reset password via email link',
    status: 'open',
    priority: 'p2',
    queue: 1,
    queueNote: 'Awaiting first response',
    lastActivity: '2h ago',
    messages: 2,
    participants: 1,
    slaPct: 22,
    escalationsOpen: 0
  },
  {
    id: 'TCK-3083',
    subject: 'Bulk data export times out at 50k rows',
    status: 'pending',
    priority: 'p1',
    queue: 4,
    queueNote: 'Waiting on engineering fix',
    lastActivity: '6h ago',
    messages: 18,
    participants: 3,
    slaPct: 78,
    escalationsOpen: 1
  },
  {
    id: 'TCK-3084',
    subject: 'Mobile app crashes on iOS 18 launch',
    status: 'escalated',
    priority: 'p0',
    queue: 3,
    queueNote: 'Repro confirmed, needs hotfix',
    lastActivity: '5m ago',
    messages: 61,
    participants: 9,
    slaPct: 99,
    escalationsOpen: 7
  },
  {
    id: 'TCK-3085',
    subject: 'Duplicate charge on annual renewal',
    status: 'pending',
    priority: 'p1',
    queue: 2,
    queueNote: 'Refund approval pending',
    lastActivity: '1d ago',
    messages: 12,
    participants: 2,
    slaPct: 88,
    escalationsOpen: 2
  },
  {
    id: 'TCK-3086',
    subject: 'API rate limit lowered without notice',
    status: 'open',
    priority: 'p1',
    queue: 5,
    queueNote: 'Routed to platform team',
    lastActivity: '3h ago',
    messages: 7,
    participants: 2,
    slaPct: 54,
    escalationsOpen: 0
  },
  {
    id: 'TCK-3087',
    subject: 'SSO login loop for enterprise tenant',
    status: 'escalated',
    priority: 'p0',
    queue: 6,
    queueNote: 'Customer blocked from login',
    lastActivity: '18m ago',
    messages: 45,
    participants: 6,
    slaPct: 97,
    escalationsOpen: 5
  },
  {
    id: 'TCK-3088',
    subject: 'Data migration missing 200 records',
    status: 'pending',
    priority: 'p1',
    queue: 4,
    queueNote: 'Backfill script running',
    lastActivity: '8h ago',
    messages: 21,
    participants: 4,
    slaPct: 82,
    escalationsOpen: 1
  },
  {
    id: 'TCK-3089',
    subject: 'Push notifications delayed by hours',
    status: 'open',
    priority: 'p2',
    queue: 1,
    queueNote: 'Queued for triage',
    lastActivity: '4h ago',
    messages: 3,
    participants: 1,
    slaPct: 31,
    escalationsOpen: 0
  },
  {
    id: 'TCK-3090',
    subject: 'Refund request stuck in review',
    status: 'resolved',
    priority: 'p2',
    queue: 2,
    queueNote: 'Closed, refund issued',
    lastActivity: '3d ago',
    messages: 9,
    participants: 2,
    slaPct: 40,
    escalationsOpen: 0
  },
  {
    id: 'TCK-3091',
    subject: 'Security researcher reported XSS in comments',
    status: 'escalated',
    priority: 'p0',
    queue: 7,
    queueNote: 'Security team engaged',
    lastActivity: '27m ago',
    messages: 15,
    participants: 4,
    slaPct: 92,
    escalationsOpen: 3
  },
  {
    id: 'TCK-3092',
    subject: 'Dashboard charts rendering blank for some users',
    status: 'pending',
    priority: 'p2',
    queue: 3,
    queueNote: 'Waiting on browser logs',
    lastActivity: '1d ago',
    messages: 11,
    participants: 2,
    slaPct: 69,
    escalationsOpen: 0
  },
  {
    id: 'TCK-3093',
    subject: 'Invoice PDF export missing line items',
    status: 'open',
    priority: 'p2',
    queue: 1,
    queueNote: 'Awaiting first response',
    lastActivity: '6h ago',
    messages: 4,
    participants: 1,
    slaPct: 28,
    escalationsOpen: 0
  },
  {
    id: 'TCK-3094',
    subject: 'Webhook signature verification failing',
    status: 'escalated',
    priority: 'p0',
    queue: 3,
    queueNote: 'Blocking partner integration',
    lastActivity: '22m ago',
    messages: 52,
    participants: 7,
    slaPct: 98,
    escalationsOpen: 6
  },
  {
    id: 'TCK-3095',
    subject: 'Team seats not syncing after upgrade',
    status: 'pending',
    priority: 'p1',
    queue: 2,
    queueNote: 'Billing team investigating',
    lastActivity: '10h ago',
    messages: 16,
    participants: 3,
    slaPct: 74,
    escalationsOpen: 1
  },
  {
    id: 'TCK-3096',
    subject: 'CSV import silently drops rows with emoji',
    status: 'open',
    priority: 'p2',
    queue: 5,
    queueNote: 'Routed to platform team',
    lastActivity: '5h ago',
    messages: 6,
    participants: 2,
    slaPct: 33,
    escalationsOpen: 0
  },
  {
    id: 'TCK-3097',
    subject: 'Two-factor codes arriving several minutes late',
    status: 'escalated',
    priority: 'p0',
    queue: 6,
    queueNote: 'Customer locked out of account',
    lastActivity: '14m ago',
    messages: 39,
    participants: 5,
    slaPct: 95,
    escalationsOpen: 4
  },
  {
    id: 'TCK-3098',
    subject: 'Dark mode toggle resets on page reload',
    status: 'resolved',
    priority: 'p2',
    queue: 1,
    queueNote: 'Closed, shipped fix',
    lastActivity: '2d ago',
    messages: 5,
    participants: 1,
    slaPct: 36,
    escalationsOpen: 0
  },
  {
    id: 'TCK-3099',
    subject: 'Bulk export API returning 500 for large accounts',
    status: 'pending',
    priority: 'p1',
    queue: 4,
    queueNote: 'Waiting on engineering fix',
    lastActivity: '7h ago',
    messages: 23,
    participants: 4,
    slaPct: 80,
    escalationsOpen: 2
  },
  {
    id: 'TCK-3100',
    subject: 'Trial account unable to invite teammates',
    status: 'open',
    priority: 'p2',
    queue: 7,
    queueNote: 'Security team engaged',
    lastActivity: '3h ago',
    messages: 8,
    participants: 2,
    slaPct: 41,
    escalationsOpen: 0
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full gap-0 py-0'>
          <TicketQueueDatatable data={ticketData} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
