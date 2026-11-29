import ScheduleCard, { type DaySchedule } from '@/components/shadcn-studio/blocks/user-schedule-02/user-schedule-02'

const scheduleData: Record<string, DaySchedule> = {
  '2025-03-02': {
    events: [
      {
        id: '1',
        title: 'Weekly Team Standup',
        platform: 'Google Meet',
        startTime: '9:00 AM',
        endTime: '9:30 AM',
        date: '02 Mar 2025',
        status: 'upcoming',
        description: 'Join us for our weekly standup to discuss project updates and roadblocks.',
        participants: [
          { name: 'John Doe', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-15.png' },
          { name: 'Jane Smith', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-13.png' }
        ]
      }
    ]
  },
  '2025-03-03': {
    events: [
      {
        id: '2',
        title: 'Client Presentation',
        platform: 'Zoom',
        startTime: '10:00 AM',
        endTime: '11:00 AM',
        date: '03 Mar 2025',
        status: 'upcoming',
        description: 'Present the quarterly report to our key clients and discuss future strategies.',
        participants: [
          { name: 'Sarah Davis', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-15.png' },
          { name: 'Mike Johnson', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-13.png' }
        ]
      },
      {
        id: '3',
        title: 'Figma Community Meetup',
        platform: 'Google Meet',
        startTime: '1:00 PM',
        endTime: '3:00 PM',
        date: '03 Mar 2025',
        status: 'completed',
        description: 'Community gathering to share design insights and network with fellow designers.',
        participants: [
          { name: 'Emily Brown', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png' },
          { name: 'Tom Anderson', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-16.png' }
        ]
      }
    ]
  },
  '2025-03-04': {
    events: [
      {
        id: '4',
        title: 'Weekly Design Meeting',
        platform: 'Google Meet',
        startTime: '10:00 AM',
        endTime: '11:30 AM',
        date: '12 Apr 2025',
        status: 'upcoming',
        description:
          "In our Weekly Design Meeting, we'll review project updates and additionally we will brainstorm new ideas for upcoming projects.",
        participants: [
          { name: 'John Doe', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-15.png' },
          { name: 'Jane Smith', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-13.png' },
          { name: 'Bob Wilson', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png' },
          { name: 'Sarah Davis', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-16.png' }
        ]
      },
      {
        id: '5',
        title: 'Development Sprint Planning',
        platform: 'Zoom',
        startTime: '10:00 AM',
        endTime: '11:30 AM',
        date: '02 Nov 2025',
        status: 'upcoming',
        description:
          'In our Development Sprint Planning and we will prioritise the most critical tasks for the upcoming sprint.',
        participants: [
          { name: 'Mike Johnson', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-13.png' },
          { name: 'Emily Brown', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png' },
          { name: 'Tom Anderson', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-16.png' },
          { name: 'Lisa White', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-17.png' },
          { name: 'Chris Martin', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-18.png' },
          { name: 'Anna Taylor', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-19.png' },
          { name: 'David Lee', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-20.png' },
          { name: 'James Wilson', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-14.png' }
        ]
      },
      {
        id: '6',
        title: 'Product Launch Strategy',
        platform: 'Zoom',
        startTime: '2:00 PM',
        endTime: '3:30 PM',
        date: '04 Mar 2025',
        status: 'completed',
        description: 'Finalize our go-to-market strategy for the upcoming product launch.',
        participants: [
          { name: 'Anna Taylor', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-19.png' },
          { name: 'David Lee', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-20.png' }
        ]
      }
    ]
  },
  '2025-03-05': {
    events: [
      {
        id: '7',
        title: 'Sprint Planning',
        platform: 'Google Meet',
        startTime: '9:00 AM',
        endTime: '10:30 AM',
        date: '05 Mar 2025',
        status: 'upcoming',
        description: 'Define and prioritize the tasks for the upcoming development sprint cycle.',
        participants: [
          { name: 'Emily Brown', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-15.png' },
          { name: 'Tom Anderson', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-13.png' },
          { name: 'Lisa White', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png' }
        ]
      },
      {
        id: '8',
        title: 'Budget Review',
        platform: 'Google Meet',
        startTime: '3:00 PM',
        endTime: '4:00 PM',
        date: '05 Mar 2025',
        status: 'completed',
        description: 'Review quarterly budget allocations and discuss resource planning.',
        participants: [{ name: 'Chris Martin', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-15.png' }]
      }
    ]
  },
  '2025-03-06': {
    events: [
      {
        id: '9',
        title: 'Demo & Retrospective',
        platform: 'Zoom',
        startTime: '10:00 AM',
        endTime: '11:30 AM',
        date: '06 Mar 2025',
        status: 'upcoming',
        description: 'Review completed work from the sprint and reflect on what went well and what can be improved.',
        participants: [
          { name: 'John Doe', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-15.png' },
          { name: 'Jane Smith', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-13.png' },
          { name: 'Bob Wilson', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-14.png' },
          { name: 'Sarah Davis', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-16.png' }
        ]
      }
    ]
  }
}

const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
]

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const WidgetCardPreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='flex justify-center'>
          <ScheduleCard scheduleData={scheduleData} months={months} dayNames={dayNames} />
        </div>
      </div>
    </div>
  )
}

export default WidgetCardPreview
