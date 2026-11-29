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
import EventCalendar03 from '@/components/shadcn-studio/blocks/event-calendar-03/event-calendar-03'

// Type Imports
import type {
  CalendarEvent,
  CalendarUser,
  EventType
} from '@/components/shadcn-studio/blocks/event-calendar-03/event-calendar-03'

const AVATAR_BASE_URL = 'https://cdn.shadcnstudio.com/ss-assets/avatar'

const users: CalendarUser[] = [
  { id: 'u1', name: 'John Carter', avatar: `${AVATAR_BASE_URL}/avatar-74.png` },
  { id: 'u2', name: 'Sarah Bennett', avatar: `${AVATAR_BASE_URL}/avatar-76.png` },
  { id: 'u3', name: 'Michael Chen', avatar: `${AVATAR_BASE_URL}/avatar-77.png` },
  { id: 'u4', name: 'Emma Wilson', avatar: `${AVATAR_BASE_URL}/avatar-80.png` },
  { id: 'u5', name: 'David Kim', avatar: `${AVATAR_BASE_URL}/avatar-78.png` }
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
    title: 'Sprint Planning',
    description: 'Plan the scope and priorities for the next sprint',
    event: 'business',
    location: 'Conference Room B',
    assigneeId: 'u1',
    day: 2,
    startHour: 9,
    durationMinutes: 90
  },
  {
    title: 'Design Handoff',
    description: 'Hand off finalized screens and specs to engineering',
    event: 'business',
    location: 'Design Studio',
    assigneeId: 'u2',
    day: 2,
    startHour: 13,
    durationMinutes: 45
  },
  {
    title: 'Client Onboarding Call',
    description: 'Walk the new client through the platform setup',
    event: 'business',
    location: 'Zoom',
    assigneeId: 'u3',
    day: 5,
    startHour: 11,
    durationMinutes: 60
  },
  {
    title: 'Team Lunch',
    description: 'Casual team lunch and catch-up',
    event: 'family',
    location: 'Downtown Bistro',
    assigneeId: 'u1',
    day: 5,
    startHour: 12,
    startMinute: 30,
    durationMinutes: 60
  },
  {
    title: 'Doctor Appointment',
    description: 'Annual check-up',
    event: 'personal',
    location: 'City Clinic',
    assigneeId: 'u4',
    day: 8,
    startHour: 15,
    durationMinutes: 45
  },
  {
    title: 'Quarterly Budget Review',
    description: 'Review and approve departmental budgets',
    event: 'business',
    location: 'Main Conference Hall',
    assigneeId: 'u1',
    day: 11,
    allDay: true
  },
  {
    title: 'Product Demo',
    description: 'Demo the latest release to stakeholders',
    event: 'business',
    location: 'Main Hall',
    assigneeId: 'u2',
    day: 14,
    startHour: 10,
    durationMinutes: 45
  },
  {
    title: 'Marketing Sync',
    description: 'Align on campaign timelines and creative assets',
    event: 'business',
    location: 'Conference Room A',
    assigneeId: 'u4',
    day: 14,
    startHour: 14,
    durationMinutes: 30
  },
  {
    title: 'Company Offsite',
    description: 'Team building and strategy planning retreat',
    event: 'holiday',
    location: 'Lakeside Resort',
    assigneeId: 'u3',
    day: 18,
    spanDays: 3
  },
  {
    title: 'Birthday Celebration',
    description: "Celebrating a teammate's birthday",
    event: 'family',
    location: 'Office Lounge',
    assigneeId: 'u5',
    day: 22,
    startHour: 16,
    durationMinutes: 60
  },
  {
    title: 'Code Freeze',
    description: 'No new merges until the release ships',
    event: 'etc',
    location: undefined,
    assigneeId: 'u2',
    day: 25,
    allDay: true
  },
  {
    title: 'Retrospective',
    description: 'Sprint retrospective and feedback session',
    event: 'business',
    location: 'Conference Room A',
    assigneeId: 'u1',
    day: 27,
    startHour: 15,
    startMinute: 30,
    durationMinutes: 60
  }
]

const generateEvents = (): CalendarEvent[] => {
  const rangeStart = startOfMonth(addMonths(new Date(), -2))
  const rangeEnd = addMonths(new Date(), 4)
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

const EventCalendar03Page = () => {
  return <EventCalendar03 events={events} users={users} />
}

export default EventCalendar03Page
