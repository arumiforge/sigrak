// Third-party Imports
import { subMinutes } from 'date-fns'

// Component Imports
import EventCalendar04 from '@/components/shadcn-studio/blocks/event-calendar-04/event-calendar-04'

// Type Imports
import type {
  Appointment,
  AppointmentStatus,
  BlockedSlot,
  LogEntry,
  StaffMember
} from '@/components/shadcn-studio/blocks/event-calendar-04/event-calendar-04'

// event-calendar-04.tsx is a 'use client' module, so its plain constant exports (StartHour, EndHour)
// come through as opaque client references here in this server component — redeclare them locally.
const START_HOUR = 8
const END_HOUR = 19

const AVATAR = (id: number) => `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${id}.png`

const staff: StaffMember[] = [
  { id: 'aalim', name: 'Aalim Hakim', role: 'Barber', avatar: AVATAR(74) },
  { id: 'sofia', name: 'Sofia Reyes', role: 'Colorist', avatar: AVATAR(76) },
  { id: 'yoyo', name: 'Yoyo ', role: 'Barber', avatar: AVATAR(77) },
  { id: 'priya', name: 'Priya Nair', role: 'Cosmetologist', avatar: AVATAR(80) },
  { id: 'jordan', name: 'Jordan Lee', role: 'Nail Technician', avatar: AVATAR(78) }
]

type AppointmentTemplate = Omit<Appointment, 'dayOffset'>

const appointmentTemplates: AppointmentTemplate[] = [
  {
    id: 'a1',
    staffId: 'aalim',
    customer: 'Virat Kohli',
    avatar: AVATAR(75),
    service: 'Haircut',
    status: 'completed',
    startMinutes: 540,
    durationMinutes: 30
  },
  {
    id: 'a2',
    staffId: 'aalim',
    customer: 'M S Dhoni',
    avatar: AVATAR(79),
    service: 'Beard Trim',
    status: 'completed',
    startMinutes: 570,
    durationMinutes: 30
  },
  {
    id: 'a3',
    staffId: 'aalim',
    customer: 'Abhishek Sharma',
    avatar: AVATAR(83),
    service: 'Hair Coloring',
    status: 'in-chair',
    startMinutes: 660,
    durationMinutes: 45
  },
  {
    id: 'a4',
    staffId: 'aalim',
    customer: 'Hardik Pandya',
    avatar: AVATAR(88),
    service: 'Haircut',
    status: 'booked',
    startMinutes: 855,
    durationMinutes: 30
  },
  {
    id: 'a5',
    staffId: 'sofia',
    customer: 'Smriti Mandhana',
    avatar: AVATAR(81),
    service: 'Hair Coloring',
    status: 'completed',
    startMinutes: 540,
    durationMinutes: 60
  },
  {
    id: 'a6',
    staffId: 'sofia',
    customer: 'Hampreet Kaur',
    avatar: AVATAR(82),
    service: 'Highlights',
    status: 'unpaid',
    startMinutes: 645,
    durationMinutes: 45
  },
  {
    id: 'a7',
    staffId: 'sofia',
    customer: 'Ben Stokes',
    avatar: AVATAR(89),
    service: 'Root Touch-Up',
    status: 'booked',
    startMinutes: 900,
    durationMinutes: 45
  },
  {
    id: 'a8',
    staffId: 'yoyo',
    customer: 'Hamza Ali',
    avatar: AVATAR(90),
    service: 'Haircut',
    status: 'arrived',
    startMinutes: 600,
    durationMinutes: 30
  },
  {
    id: 'a9',
    staffId: 'yoyo',
    customer: 'Chloe Bennett',
    avatar: AVATAR(34),
    service: 'Kids Haircut',
    status: 'booked',
    startMinutes: 630,
    durationMinutes: 30
  },
  {
    id: 'a10',
    staffId: 'yoyo',
    customer: 'Ava Thompson',
    avatar: AVATAR(43),
    service: 'Beard Trim',
    status: 'booked',
    startMinutes: 840,
    durationMinutes: 30
  },
  {
    id: 'a11',
    staffId: 'yoyo',
    customer: 'Smriti Mandhana',
    avatar: AVATAR(81),
    service: 'Haircut',
    status: 'cancelled',
    startMinutes: 1020,
    durationMinutes: 30
  },
  {
    id: 'a12',
    staffId: 'priya',
    customer: 'Ella Robinson',
    avatar: AVATAR(45),
    service: 'Facial',
    status: 'completed',
    startMinutes: 480,
    durationMinutes: 30
  },
  {
    id: 'a13',
    staffId: 'priya',
    customer: 'Hardik Pandya',
    avatar: AVATAR(88),
    service: 'Deep Conditioning',
    status: 'completed',
    startMinutes: 555,
    durationMinutes: 45
  },
  {
    id: 'a14',
    staffId: 'priya',
    customer: 'Virat Kohli',
    avatar: AVATAR(75),
    service: 'Blowout',
    status: 'arrived',
    startMinutes: 690,
    durationMinutes: 45
  },
  {
    id: 'a15',
    staffId: 'jordan',
    customer: 'Chloe Bennett',
    avatar: AVATAR(34),
    service: 'Gel Manicure',
    status: 'booked',
    startMinutes: 510,
    durationMinutes: 45
  },
  {
    id: 'a16',
    staffId: 'jordan',
    customer: 'Ella Robinson',
    avatar: AVATAR(45),
    service: 'Pedicure',
    status: 'booked',
    startMinutes: 825,
    durationMinutes: 45
  },
  {
    id: 'a17',
    staffId: 'jordan',
    customer: 'Hampreet Kaur',
    avatar: AVATAR(82),
    service: 'Gel Polish',
    status: 'booked',
    startMinutes: 930,
    durationMinutes: 45
  }
]

const DAY_OFFSETS = [-3, -2, -1, 0, 1, 2, 3]

const JITTER_STEPS_MINUTES = [-30, -15, 15, 30]

function statusForOffset(offset: number, templateStatus: AppointmentStatus): AppointmentStatus {
  if (offset === 0 || templateStatus === 'cancelled') return templateStatus

  return offset < 0 ? 'completed' : 'booked'
}

/** Deterministic pseudo-random jitter so other days don't all mirror today's exact schedule. */
function jitterMinutes(offset: number, index: number): number {
  if (offset === 0) return 0

  const hash = Math.abs(Math.sin(offset * 12.9898 + index * 78.233) * 43758.5453)
  const fraction = hash - Math.floor(hash)

  return JITTER_STEPS_MINUTES[Math.floor(fraction * JITTER_STEPS_MINUTES.length)] ?? 0
}

const appointments: Appointment[] = [
  ...DAY_OFFSETS.flatMap(offset =>
    appointmentTemplates.map((template, index) => {
      const jitteredStart = template.startMinutes + jitterMinutes(offset, index)
      const maxStart = END_HOUR * 60 - template.durationMinutes
      const startMinutes = Math.min(Math.max(jitteredStart, START_HOUR * 60), maxStart)

      return {
        ...template,
        id: `${template.id}-d${offset}`,
        dayOffset: offset,
        status: statusForOffset(offset, template.status),
        startMinutes
      }
    })
  ),
  {
    id: 'ad1',
    staffId: 'jordan',
    customer: 'Team',
    avatar: AVATAR(93),
    service: 'Nail Art Workshop',
    status: 'booked',
    startMinutes: START_HOUR * 60,
    durationMinutes: (END_HOUR - START_HOUR) * 60,
    dayOffset: 0,
    allDay: true
  }
]

const blockedSlots: BlockedSlot[] = [
  { id: 'b1', staffId: 'aalim', label: 'Lunch', startMinutes: 720, durationMinutes: 60 },
  { id: 'b2', staffId: 'sofia', label: 'Lunch', startMinutes: 780, durationMinutes: 60 },
  { id: 'b3', staffId: 'yoyo', label: 'Lunch', startMinutes: 720, durationMinutes: 60 },
  { id: 'b4', staffId: 'priya', label: 'Lunch', startMinutes: 780, durationMinutes: 30 },
  { id: 'b5', staffId: 'priya', label: 'Sanitizing Tools', startMinutes: 1050, durationMinutes: 60 },
  { id: 'b6', staffId: 'jordan', label: 'Inventory & Restock', startMinutes: 600, durationMinutes: 180 },
  { id: 'b7', staffId: 'jordan', label: 'Lunch', startMinutes: 780, durationMinutes: 30 }
]

const logEntries: LogEntry[] = [
  {
    id: 'l1',
    customer: 'M S Dhoni',
    action: 'Rescheduled',
    staffName: 'Aalim Hakim',
    service: 'Beard Trim',
    detail: 'Moved to 9:30 AM',
    timestamp: subMinutes(new Date(), 3)
  },
  {
    id: 'l2',
    customer: 'Virat Kohli',
    action: 'Status',
    staffName: 'Priya Nair',
    service: 'Blowout',
    detail: 'Marked Arrived',
    timestamp: subMinutes(new Date(), 9)
  },
  {
    id: 'l3',
    customer: 'Abhishek Sharma',
    action: 'Status',
    staffName: 'Aalim Hakim',
    service: 'Hair Coloring',
    detail: 'Marked In Chair',
    timestamp: subMinutes(new Date(), 14)
  },
  {
    id: 'l4',
    customer: 'Hampreet Kaur',
    action: 'Status',
    staffName: 'Sofia Reyes',
    service: 'Highlights',
    detail: 'Marked Unpaid',
    timestamp: subMinutes(new Date(), 21)
  },
  {
    id: 'l5',
    customer: 'Smriti Mandhana',
    action: 'Cancelled',
    staffName: 'Yoyo ',
    service: 'Haircut',
    detail: 'Called to cancel',
    timestamp: subMinutes(new Date(), 28)
  },
  {
    id: 'l6',
    customer: 'Ella Robinson',
    action: 'Rescheduled',
    staffName: 'Jordan Lee',
    service: 'Pedicure',
    detail: 'Moved to 1:45 PM',
    timestamp: subMinutes(new Date(), 35)
  },
  {
    id: 'l7',
    customer: 'Hamza Ali',
    action: 'Status',
    staffName: 'Yoyo ',
    service: 'Haircut',
    detail: 'Marked Arrived',
    timestamp: subMinutes(new Date(), 47)
  },
  {
    id: 'l8',
    customer: 'Virat Kohli',
    action: 'Booked',
    staffName: 'Aalim Hakim',
    service: 'Haircut',
    detail: 'Scheduled for 9:00 AM',
    timestamp: subMinutes(new Date(), 60)
  }
]

const EventCalendar04Page = () => {
  return (
    <EventCalendar04 staff={staff} appointments={appointments} blockedSlots={blockedSlots} logEntries={logEntries} />
  )
}

export default EventCalendar04Page
