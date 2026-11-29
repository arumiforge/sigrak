import ActivityTimelineCard from '@/components/shadcn-studio/blocks/widget-component-28/widget-component-28'

const activityLog = [
  {
    id: 'invoices-paid',
    title: '12 Invoices have been paid',
    timestamp: '12 min ago',
    detail: 'Invoices have been paid to the company',
    attachment: { name: 'invoice.pdf' }
  },
  {
    id: 'client-meeting',
    title: 'Client Meeting',
    timestamp: '45 min ago',
    detail: 'Project meeting with john @10:15am',
    person: {
      name: 'Lester McCarthy (Client)',
      role: 'CEO of Pixinvent',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-17.png',
      initials: 'LM'
    }
  },
  {
    id: 'new-project',
    title: 'Create a new project for client',
    timestamp: '2 Day Ago',
    detail: '6 team members in a project',
    teamMembers: [
      { name: 'Alice Stone', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-3.png', initials: 'AS' },
      { name: 'Curtis Fletcher', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png', initials: 'CF' },
      { name: 'Darrell Barnes', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-4.png', initials: 'DB' }
    ],
    teamExtraCount: 3
  },
  {
    id: 'new-handbag-order',
    title: 'Order of the New Hand Bag',
    timestamp: '5 Day Ago'
  }
]

const WidgetCardPreview = () => {
  return (
    <div className='mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-16'>
      <div className='flex justify-center'>
        <ActivityTimelineCard title='User Activity Timeline' activityLog={activityLog} className='w-full max-w-200' />
      </div>
    </div>
  )
}

export default WidgetCardPreview
