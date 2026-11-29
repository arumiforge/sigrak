import { Card } from '@/components/ui/card'

import BulkDrag, {
  type Item
} from '@/components/shadcn-studio/blocks/datatable-drag-and-drop-02/datatable-drag-and-drop-02'

const ticketData: Item[] = [
  {
    id: 'tkt-1001',
    subject: 'Invoice total does not match checkout',
    customer: 'Northwind Labs',
    channel: 'Email',
    assignee: 'Ava Brooks',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
    priority: 'urgent',
    status: 'open',
    sla: '1h left',
    updated: 'Today'
  },
  {
    id: 'tkt-1002',
    subject: 'Cannot export report to CSV',
    customer: 'Bluepeak Retail',
    channel: 'Chat',
    assignee: 'Jonas Weber',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png',
    priority: 'high',
    status: 'open',
    sla: 'Breached',
    updated: 'Today'
  },
  {
    id: 'tkt-1003',
    subject: 'Request for SSO setup',
    customer: 'Atlas Health',
    channel: 'Web form',
    assignee: 'Sofia Marin',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png',
    priority: 'normal',
    status: 'pending',
    sla: '1d left',
    updated: 'Yesterday'
  },
  {
    id: 'tkt-1004',
    subject: 'Webhook retries returning 500',
    customer: 'Orbit Logistics',
    channel: 'Email',
    assignee: 'Marcus Lee',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png',
    priority: 'high',
    status: 'open',
    sla: '3h left',
    updated: 'Yesterday'
  },
  {
    id: 'tkt-1005',
    subject: 'Update billing email address',
    customer: 'Kestrel Studio',
    channel: 'Chat',
    assignee: 'Hana Sato',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-82.png',
    priority: 'low',
    status: 'pending',
    sla: '2d left',
    updated: 'Mon'
  },
  {
    id: 'tkt-1006',
    subject: 'Dashboard loads slowly on mobile',
    customer: 'Harbor Foods',
    channel: 'Phone',
    assignee: 'Noor Haddad',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png',
    priority: 'normal',
    status: 'open',
    sla: '5h left',
    updated: 'Mon'
  },
  {
    id: 'tkt-1007',
    subject: 'Add teammate to workspace',
    customer: 'Lumen Partners',
    channel: 'Web form',
    assignee: 'Elif Demir',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-85.png',
    priority: 'low',
    status: 'solved',
    sla: 'Resolved',
    updated: 'Sun'
  },
  {
    id: 'tkt-1008',
    subject: 'Two-factor codes not arriving',
    customer: 'Cobalt Energy',
    channel: 'Phone',
    assignee: 'Leo Grant',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-77.png',
    priority: 'urgent',
    status: 'open',
    sla: 'Breached',
    updated: 'Today'
  },
  {
    id: 'tkt-1009',
    subject: 'Custom domain SSL pending',
    customer: 'Maple Commerce',
    channel: 'Email',
    assignee: 'Yuki Tanaka',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-87.png',
    priority: 'normal',
    status: 'pending',
    sla: '1d left',
    updated: 'Fri'
  },
  {
    id: 'tkt-1010',
    subject: 'Refund not reflected on statement',
    customer: 'Sable Apparel',
    channel: 'Email',
    assignee: 'Ruth Adeyemi',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-91.png',
    priority: 'high',
    status: 'open',
    sla: '4h left',
    updated: 'Fri'
  },
  {
    id: 'tkt-1011',
    subject: 'Export timeout on large workspaces',
    customer: 'Cedar Analytics',
    channel: 'Chat',
    assignee: 'Omar Haddad',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png',
    priority: 'high',
    status: 'open',
    sla: '2h left',
    updated: 'Today'
  },
  {
    id: 'tkt-1012',
    subject: 'Password reset link expired',
    customer: 'Tidewater Bank',
    channel: 'Email',
    assignee: 'Ava Brooks',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
    priority: 'urgent',
    status: 'open',
    sla: 'Breached',
    updated: 'Today'
  },
  {
    id: 'tkt-1013',
    subject: 'Mobile push notifications delayed',
    customer: 'Pixel Market',
    channel: 'Chat',
    assignee: 'Ben Okafor',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-78.png',
    priority: 'normal',
    status: 'pending',
    sla: '6h left',
    updated: 'Thu'
  },
  {
    id: 'tkt-1014',
    subject: 'Seat count mismatch on invoice',
    customer: 'Summit Freight',
    channel: 'Email',
    assignee: 'Marcus Lee',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png',
    priority: 'normal',
    status: 'open',
    sla: '1d left',
    updated: 'Thu'
  },
  {
    id: 'tkt-1015',
    subject: 'Cannot remove former employee',
    customer: 'Greenleaf Co',
    channel: 'Phone',
    assignee: 'Sofia Marin',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png',
    priority: 'high',
    status: 'open',
    sla: '8h left',
    updated: 'Wed'
  },
  {
    id: 'tkt-1016',
    subject: 'Bulk import stuck at 60%',
    customer: 'Vantage Media',
    channel: 'Web form',
    assignee: 'Jonas Weber',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png',
    priority: 'normal',
    status: 'pending',
    sla: '2d left',
    updated: 'Wed'
  },
  {
    id: 'tkt-1017',
    subject: 'Audit log missing last week',
    customer: 'Ironclad Security',
    channel: 'Email',
    assignee: 'Noor Haddad',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png',
    priority: 'urgent',
    status: 'open',
    sla: 'Breached',
    updated: 'Tue'
  },
  {
    id: 'tkt-1018',
    subject: 'Theme colors not saving',
    customer: 'Pinecrest Studio',
    channel: 'Chat',
    assignee: 'Hana Sato',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-82.png',
    priority: 'low',
    status: 'solved',
    sla: 'Resolved',
    updated: 'Tue'
  },
  {
    id: 'tkt-1019',
    subject: 'Dark mode text contrast',
    customer: 'Brightline Design',
    channel: 'Web form',
    assignee: 'Elif Demir',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-85.png',
    priority: 'low',
    status: 'open',
    sla: '3d left',
    updated: 'Mon'
  },
  {
    id: 'tkt-1020',
    subject: 'Slack alerts sent twice',
    customer: 'Foundry Labs',
    channel: 'Email',
    assignee: 'Tom Eriksen',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-88.png',
    priority: 'normal',
    status: 'open',
    sla: '5h left',
    updated: 'Mon'
  },
  {
    id: 'tkt-1021',
    subject: 'Team invite emails in spam',
    customer: 'Quarry Health',
    channel: 'Email',
    assignee: 'Ruth Adeyemi',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-91.png',
    priority: 'normal',
    status: 'solved',
    sla: 'Resolved',
    updated: 'Sun'
  },
  {
    id: 'tkt-1022',
    subject: 'Downgrade plan mid-cycle',
    customer: 'Harbor Foods',
    channel: 'Phone',
    assignee: 'Omar Haddad',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png',
    priority: 'low',
    status: 'pending',
    sla: '4d left',
    updated: 'Sun'
  },
  {
    id: 'tkt-1023',
    subject: 'API rate limit too strict',
    customer: 'Nimbus Cloud',
    channel: 'Chat',
    assignee: 'Leo Grant',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-77.png',
    priority: 'high',
    status: 'open',
    sla: '2h left',
    updated: 'Today'
  },
  {
    id: 'tkt-1024',
    subject: 'Calendar sync drops events',
    customer: 'Orchid Travel',
    channel: 'Web form',
    assignee: 'Yuki Tanaka',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-87.png',
    priority: 'normal',
    status: 'open',
    sla: '1d left',
    updated: 'Fri'
  }
]

const BulkDragPreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full py-0'>
          <BulkDrag data={ticketData} />
        </Card>
      </div>
    </div>
  )
}

export default BulkDragPreview
