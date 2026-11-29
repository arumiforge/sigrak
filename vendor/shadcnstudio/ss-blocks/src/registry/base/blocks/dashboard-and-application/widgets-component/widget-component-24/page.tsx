import ProjectOverviewCard from '@/components/shadcn-studio/blocks/widget-component-24/widget-component-24'

const project = {
  title: 'Figma Dashboard',
  client: 'Jerry Greene',
  budgetSpent: '$52.7k',
  budgetTotal: '28.4k',
  startDate: '12/12/20',
  deadline: '25/12/21',
  description: "Time is our most valuable asset, that's why we want to help you save it.",
  allHours: '142/420',
  daysLeftLabel: '5 day left',
  tasks: '100/285',
  completion: 35,
  members: [
    { name: 'Cecilia Payne', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png', initials: 'CP' },
    { name: 'Curtis Fletcher', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png', initials: 'CF' },
    { name: 'Alice Stone', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-3.png', initials: 'AS' }
  ],
  membersLabel: '82 members',
  commentsCount: 20
}

const WidgetCardPreview = () => {
  return (
    <div className='mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-16'>
      <div className='flex justify-center'>
        <ProjectOverviewCard project={project} className='w-full max-w-100' />
      </div>
    </div>
  )
}

export default WidgetCardPreview
