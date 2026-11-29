// Third-party Imports
import {
  addDays,
  addMinutes,
  addMonths,
  differenceInCalendarMonths,
  getDaysInMonth,
  setDate,
  setHours,
  setMinutes,
  startOfMonth
} from 'date-fns'

// Component Imports
import EventCalendar05 from '@/components/shadcn-studio/blocks/event-calendar-05/event-calendar-05'

// Type Imports
import type {
  CalendarEvent,
  CalendarUser,
  EventType
} from '@/components/shadcn-studio/blocks/event-calendar-05/event-calendar-05'

const AVATAR_BASE_URL = 'https://cdn.shadcnstudio.com/ss-assets/avatar'

const users: CalendarUser[] = [
  { id: 'u1', name: 'John Carter', avatar: `${AVATAR_BASE_URL}/avatar-74.png` },
  { id: 'u2', name: 'Sarah Bennett', avatar: `${AVATAR_BASE_URL}/avatar-76.png` },
  { id: 'u3', name: 'Michael Chen', avatar: `${AVATAR_BASE_URL}/avatar-77.png` },
  { id: 'u4', name: 'Emma Wilson', avatar: `${AVATAR_BASE_URL}/avatar-80.png` }
]

type EventTemplate = {
  title: string
  description: string
  event: EventType
  location?: string
  assigneeId?: string
  day: number
  startHour?: number
  startMinute?: number
  durationMinutes?: number
  allDay?: boolean
  spanDays?: number
}

const monthlyEventTemplates: EventTemplate[] = [
  {
    title: 'New Month Kickoff',
    description: 'Align on priorities for the month ahead',
    event: 'business',
    location: 'Conference Room A',
    assigneeId: 'u1',
    day: 1,
    startHour: 9,
    durationMinutes: 90
  },
  {
    title: 'Sprint Planning',
    description: 'Plan the scope and priorities for the next sprint',
    event: 'business',
    location: 'Conference Room B',
    assigneeId: 'u1',
    day: 2,
    startHour: 9,
    durationMinutes: 180
  },
  {
    title: 'Design Review',
    description: 'Review the latest screens with the product team',
    event: 'business',
    location: 'Design Studio',
    assigneeId: 'u2',
    day: 2,
    startHour: 13,
    durationMinutes: 120
  },
  {
    title: 'Morning Standup',
    description: 'Quick sync on daily progress and blockers',
    event: 'business',
    location: 'Zoom',
    assigneeId: 'u1',
    day: 3,
    startHour: 9,
    durationMinutes: 60
  },
  {
    title: 'Team Sync',
    description: 'Cross-team coordination on shared deliverables',
    event: 'business',
    location: 'Conference Room A',
    assigneeId: 'u1',
    day: 3,
    startHour: 11,
    durationMinutes: 120
  },
  {
    title: 'Vendor Call',
    description: 'Negotiate renewal terms with the hosting vendor',
    event: 'business',
    location: 'Zoom',
    assigneeId: 'u4',
    day: 3,
    startHour: 11,
    startMinute: 30,
    durationMinutes: 120
  },
  {
    title: 'Team Lunch',
    description: 'Casual team lunch and catch-up',
    event: 'family',
    location: 'Downtown Bistro',
    assigneeId: 'u1',
    day: 4,
    startHour: 12,
    startMinute: 30,
    durationMinutes: 120
  },
  {
    title: 'Client Onboarding Call',
    description: 'Walk the new client through the platform setup',
    event: 'business',
    location: 'Zoom',
    assigneeId: 'u3',
    day: 5,
    startHour: 11,
    durationMinutes: 120
  },
  {
    title: 'Doctor Appointment',
    description: 'Annual check-up',
    event: 'personal',
    location: 'City Clinic',
    assigneeId: 'u4',
    day: 6,
    startHour: 15,
    durationMinutes: 120
  },
  {
    title: 'Weekend Hike',
    description: 'Group hike at the lakeside trail',
    event: 'family',
    location: 'Trailhead Park',
    assigneeId: 'u2',
    day: 7,
    allDay: true
  },
  {
    title: 'Quarterly Budget Review',
    description: 'Review and approve departmental budgets',
    event: 'business',
    location: 'Main Conference Hall',
    assigneeId: 'u1',
    day: 8,
    allDay: true
  },
  {
    title: 'Product Demo',
    description: 'Demo the latest release to stakeholders',
    event: 'business',
    location: 'Main Hall',
    assigneeId: 'u2',
    day: 9,
    startHour: 10,
    durationMinutes: 120
  },
  {
    title: 'Marketing Sync',
    description: 'Align on campaign timelines and creative assets',
    event: 'business',
    location: 'Conference Room A',
    assigneeId: 'u4',
    day: 9,
    startHour: 14,
    durationMinutes: 90
  },
  {
    title: 'Gym Session',
    description: 'Weekly strength training session',
    event: 'personal',
    location: 'Fitness Center',
    assigneeId: 'u4',
    day: 10,
    startHour: 18,
    durationMinutes: 120
  },
  {
    title: 'Investor Update Call',
    description: 'Share monthly progress with investors',
    event: 'business',
    location: 'Zoom',
    assigneeId: 'u1',
    day: 11,
    startHour: 9,
    startMinute: 30,
    durationMinutes: 120
  },
  {
    title: 'Birthday Celebration',
    description: "Celebrating a teammate's birthday",
    event: 'family',
    location: 'Office Lounge',
    assigneeId: 'u2',
    day: 12,
    startHour: 16,
    durationMinutes: 120
  },
  {
    title: 'Code Freeze',
    description: 'No new merges until the release ships',
    event: 'etc',
    location: undefined,
    assigneeId: 'u1',
    day: 13,
    allDay: true
  },
  {
    title: 'Company Offsite',
    description: 'Team building and strategy planning retreat',
    event: 'holiday',
    location: 'Lakeside Resort',
    assigneeId: 'u3',
    day: 15,
    spanDays: 3
  },
  {
    title: 'Customer Feedback Session',
    description: 'Walk through recent feedback with the support team',
    event: 'business',
    location: 'Zoom',
    assigneeId: 'u3',
    day: 17,
    startHour: 11,
    durationMinutes: 120
  },
  {
    title: 'Dentist Appointment',
    description: 'Routine dental cleaning',
    event: 'personal',
    location: 'City Clinic',
    assigneeId: 'u2',
    day: 18,
    startHour: 9,
    durationMinutes: 90
  },
  {
    title: 'All-Hands Meeting',
    description: 'Company-wide update on roadmap and results',
    event: 'business',
    location: 'Main Hall',
    assigneeId: 'u1',
    day: 19,
    startHour: 15,
    durationMinutes: 120
  },
  {
    title: 'Design Critique',
    description: 'Group review of in-progress design work',
    event: 'business',
    location: 'Design Studio',
    assigneeId: 'u2',
    day: 19,
    startHour: 15,
    startMinute: 30,
    durationMinutes: 120
  },
  {
    title: 'Family Dinner',
    description: 'Dinner at home with the family',
    event: 'family',
    location: 'Home',
    assigneeId: 'u1',
    day: 21,
    startHour: 19,
    durationMinutes: 180
  },
  {
    title: 'Retrospective',
    description: 'Sprint retrospective and feedback session',
    event: 'business',
    location: 'Conference Room A',
    assigneeId: 'u1',
    day: 23,
    startHour: 15,
    startMinute: 30,
    durationMinutes: 120
  },
  {
    title: 'Public Holiday',
    description: 'Office closed for the public holiday',
    event: 'holiday',
    location: undefined,
    assigneeId: undefined,
    day: 24,
    allDay: true
  },
  {
    title: 'Yoga Class',
    description: 'Morning yoga session',
    event: 'personal',
    location: 'Studio B',
    assigneeId: 'u3',
    day: 26,
    startHour: 7,
    startMinute: 30,
    durationMinutes: 120
  },
  {
    title: 'Month-End Wrap-up',
    description: 'Close out tasks and review outstanding items',
    event: 'etc',
    location: 'Conference Room B',
    assigneeId: 'u4',
    day: 28,
    startHour: 16,
    durationMinutes: 90
  },
  {
    title: 'Sunrise Run',
    description: 'Early morning run along the riverside',
    event: 'personal',
    location: 'Riverside Park',
    assigneeId: 'u2',
    day: 4,
    startHour: 5,
    startMinute: 30,
    durationMinutes: 90
  },
  {
    title: 'Overnight Deployment',
    description: 'Roll out the release during the low-traffic window',
    event: 'business',
    location: 'Remote',
    assigneeId: 'u3',
    day: 5,
    startHour: 1,
    durationMinutes: 150
  },
  {
    title: 'APAC Sync Call',
    description: 'Weekly sync with the Asia-Pacific team',
    event: 'business',
    location: 'Zoom',
    assigneeId: 'u1',
    day: 6,
    startHour: 2,
    durationMinutes: 90
  },
  {
    title: 'Airport Pickup',
    description: 'Pick up family arriving on the early flight',
    event: 'family',
    location: 'International Airport',
    assigneeId: 'u4',
    day: 7,
    startHour: 4,
    startMinute: 30,
    durationMinutes: 90
  },
  {
    title: 'Server Maintenance Window',
    description: 'Scheduled database and infrastructure maintenance',
    event: 'etc',
    location: 'Remote',
    assigneeId: 'u3',
    day: 8,
    startHour: 3,
    durationMinutes: 120
  },
  {
    title: 'Early Gym Session',
    description: 'Strength training before the workday',
    event: 'personal',
    location: 'FitHub Gym',
    assigneeId: 'u2',
    day: 9,
    startHour: 6,
    durationMinutes: 60
  },
  {
    title: 'Night Shift Handover',
    description: 'Hand over open issues to the morning on-call team',
    event: 'business',
    location: 'Operations Room',
    assigneeId: 'u4',
    day: 10,
    startHour: 0,
    startMinute: 30,
    durationMinutes: 90
  }
]

const generateEvents = (): CalendarEvent[] => {
  const rangeStart = startOfMonth(addMonths(new Date(), -2))
  const rangeEnd = addMonths(new Date(), 3)
  const monthsInRange = Math.max(1, differenceInCalendarMonths(rangeEnd, rangeStart) + 1)

  const events: CalendarEvent[] = []

  for (let monthIndex = 0; monthIndex < monthsInRange; monthIndex++) {
    const monthAnchor = addMonths(rangeStart, monthIndex)
    const daysInMonth = getDaysInMonth(monthAnchor)

    monthlyEventTemplates.forEach((template, templateIndex) => {
      if (template.day > daysInMonth) return

      const start = setMinutes(
        setHours(setDate(monthAnchor, template.day), template.startHour ?? 0),
        template.startMinute ?? 0
      )

      const end = template.allDay
        ? start
        : template.spanDays
          ? addDays(start, template.spanDays)
          : addMinutes(start, template.durationMinutes ?? 60)

      events.push({
        id: `${monthIndex}-${templateIndex}`,
        title: template.title,
        description: template.description,
        start,
        end,
        allDay: template.allDay,
        event: template.event,
        location: template.location,
        assigneeId: template.assigneeId
      })
    })
  }

  return events
}

const events = generateEvents()

const EventCalendar05Page = () => {
  return <EventCalendar05 events={events} users={users} />
}

export default EventCalendar05Page
