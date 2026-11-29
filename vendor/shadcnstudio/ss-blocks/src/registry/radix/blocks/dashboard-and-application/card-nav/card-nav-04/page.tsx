import ScheduleCard, { type DaySchedule } from '@/components/shadcn-studio/blocks/card-nav-04/card-nav-04'

const scheduleData: Record<string, DaySchedule> = {
  '2025-03-02': {
    meetings: [
      {
        id: '1',
        title: 'Weekly Team Standup',
        platform: 'Google Meet',
        startTime: '9:00',
        endTime: '9:30',
        participants: [
          { name: 'John Doe', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-15.png' },
          { name: 'Jane Smith', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-13.png' }
        ],
        expanded: false
      }
    ],
    events: [
      {
        id: '2',
        title: 'Tesla 4th year Celebration Party',
        host: 'Emma Wright',
        location: '341 Windy Ridge Road',
        state: 'California',
        startTime: '14:00',
        endTime: '15:00',
        expanded: false
      }
    ],
    holidays: []
  },
  '2025-03-03': {
    meetings: [
      {
        id: '3',
        title: 'Client Presentation',
        platform: 'Zoom',
        startTime: '10:00',
        endTime: '11:00',
        participants: [
          { name: 'Sarah Davis', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-15.png' },
          { name: 'Mike Johnson', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-13.png' }
        ],
        expanded: false
      }
    ],
    events: [
      {
        id: '4',
        title: 'Figma 3rd community meetup',
        host: 'Lindsey Workman',
        location: '123 Creative Street',
        state: 'New York',
        startTime: '13:00',
        endTime: '15:00',
        expanded: false
      }
    ],
    holidays: [
      {
        id: '5',
        title: 'Spring Break',
        startTime: 'All Day',
        endTime: '',
        description: 'A week-long break to enjoy the spring season.',
        holidayType: 'School Holiday',
        expanded: false
      }
    ]
  },
  '2025-03-04': {
    meetings: [
      {
        id: '6',
        title: 'Meeting with Marley Aminoff',
        platform: 'Google Meet',
        startTime: '8:00',
        endTime: '8:45',
        participants: [
          { name: 'John Doe', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-15.png' },
          { name: 'Jane Smith', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-13.png' },
          { name: 'Bob Wilson', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png' }
        ],
        expanded: false
      },
      {
        id: '7',
        title: 'Meeting with Jcob Shroff',
        platform: 'Team',
        startTime: '10:00',
        endTime: '10:45',
        participants: [],
        expanded: false
      },
      {
        id: '8',
        title: 'Meeting with Amelie Laurent',
        platform: 'Zoom',
        startTime: '14:00',
        endTime: '14:45',
        participants: [
          { name: 'Sarah Davis', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-15.png' },
          { name: 'Mike Johnson', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-13.png' },
          { name: 'Emily Brown', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png' },
          { name: 'Tom Anderson', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-16.png' },
          { name: 'Lisa White', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-17.png' },
          { name: 'Chris Martin', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-18.png' },
          { name: 'Anna Taylor', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-19.png' },
          { name: 'David Lee', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-20.png' }
        ],
        expanded: false
      }
    ],
    events: [
      {
        id: '9',
        title: 'Team Building Activity',
        host: 'Michael Scott',
        location: 'Dunder Mifflin Office, Scranton',
        state: 'Pennsylvania',
        startTime: '16:00',
        endTime: '18:00',
        expanded: false
      },
      {
        id: '10',
        title: 'Product Launch',
        host: 'Elon Musk',
        location: 'Tesla HQ, Palo Alto',
        state: 'California',
        startTime: '11:00',
        endTime: '12:00',
        expanded: false
      }
    ],
    holidays: [
      {
        id: '11',
        title: 'Company Anniversary',
        startTime: 'All Day',
        endTime: '',
        description: 'Celebrating the founding of the company.',
        holidayType: 'Company Holiday',
        expanded: false
      }
    ]
  },
  '2025-03-05': {
    meetings: [
      {
        id: '12',
        title: 'Sprint Planning',
        platform: 'Team',
        startTime: '9:00',
        endTime: '10:30',
        participants: [
          { name: 'Emily Brown', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-15.png' },
          { name: 'Tom Anderson', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-13.png' },
          { name: 'Lisa White', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png' }
        ],
        expanded: false
      },
      {
        id: '13',
        title: 'Budget Review',
        platform: 'Google Meet',
        startTime: '15:00',
        endTime: '16:00',
        participants: [{ name: 'Chris Martin', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-15.png' }],
        expanded: false
      }
    ],
    events: [
      {
        id: '14',
        title: 'Networking Event',
        host: 'Jane Doe',
        location: 'Tech Hub, San Francisco',
        state: 'California',
        startTime: '18:00',
        endTime: '20:00',
        expanded: false
      }
    ],
    holidays: [
      {
        id: '15',
        title: 'Founders Day',
        startTime: 'All Day',
        endTime: '',
        description: 'A day to honor the founders of the organization.',
        holidayType: 'Cultural Holiday',
        expanded: false
      }
    ]
  },
  '2025-03-06': {
    meetings: [
      {
        id: '16',
        title: 'Demo & Retrospective',
        platform: 'Zoom',
        startTime: '10:00',
        endTime: '11:30',
        participants: [
          { name: 'John Doe', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-15.png' },
          { name: 'Jane Smith', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-13.png' },
          { name: 'Bob Wilson', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-14.png' },
          { name: 'Sarah Davis', avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-16.png' }
        ],
        expanded: false
      }
    ],
    events: [
      {
        id: '17',
        title: 'Happy Hour',
        host: 'Jim Halpert',
        location: "Poor Richard's Pub, Scranton",
        state: 'Pennsylvania',
        startTime: '17:00',
        endTime: '19:00',
        expanded: false
      }
    ],
    holidays: [
      {
        id: '18',
        title: 'Spring Festival',
        startTime: 'All Day',
        endTime: '',
        description: 'A festival to celebrate the arrival of spring.',
        holidayType: 'Religious Holiday',
        expanded: false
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
