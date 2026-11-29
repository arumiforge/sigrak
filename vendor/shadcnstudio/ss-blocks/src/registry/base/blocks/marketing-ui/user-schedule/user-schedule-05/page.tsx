// Third-party Imports
import { addDays, format } from 'date-fns'

// Component Imports
import UserSchedule05 from '@/components/shadcn-studio/blocks/user-schedule-05/user-schedule-05'

// Type Imports
import type { Lesson, Room, Teacher } from '@/components/shadcn-studio/blocks/user-schedule-05/user-schedule-05'

const AVATAR = (id: number) => `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${id}.png`

const teachers: Teacher[] = [
  { id: 'teacher-1', name: 'Elena Marlowe', role: 'Piano', avatar: AVATAR(84), initials: 'EM' },
  { id: 'teacher-2', name: 'Jonas Weber', role: 'Guitar', avatar: AVATAR(93), initials: 'JW' },
  { id: 'teacher-3', name: 'Marcus Bell', role: 'Drums', avatar: AVATAR(78), initials: 'MB' },
  { id: 'teacher-4', name: 'Sofia Lindqvist', role: 'Violin', avatar: AVATAR(76), initials: 'SL' }
]

const rooms: Room[] = [
  { id: 'room-1', name: 'Studio A' },
  { id: 'room-2', name: 'Studio B' },
  { id: 'room-3', name: 'Drum Room' },
  { id: 'room-4', name: 'Rehearsal Hall' }
]

const today = new Date()
const D = (offset: number) => format(addDays(today, offset), 'yyyy-MM-dd')

const lessons: Lesson[] = [
  {
    id: 'lesson-1',
    student: 'Amelia Hart',
    instrument: 'piano',
    teacherId: 'teacher-1',
    roomId: 'room-1',
    date: D(0),
    startTime: '09:00',
    duration: 60,
    status: 'completed',
    notes: 'Working on Chopin Nocturne Op. 9 No. 2.'
  },
  {
    id: 'lesson-2',
    student: 'Noah Fischer',
    instrument: 'guitar',
    teacherId: 'teacher-2',
    roomId: 'room-2',
    date: D(0),
    startTime: '09:30',
    duration: 45,
    status: 'confirmed'
  },
  {
    id: 'lesson-3',
    student: 'Leo Park',
    instrument: 'drums',
    teacherId: 'teacher-3',
    roomId: 'room-3',
    date: D(0),
    startTime: '10:30',
    duration: 45,
    status: 'pending'
  },
  {
    id: 'lesson-4',
    student: 'Chloe Bennett',
    instrument: 'violin',
    teacherId: 'teacher-4',
    roomId: 'room-4',
    date: D(0),
    startTime: '11:00',
    duration: 60,
    status: 'pending'
  },
  {
    id: 'lesson-5',
    student: 'Ethan Cole',
    instrument: 'guitar',
    teacherId: 'teacher-2',
    roomId: 'room-2',
    date: D(0),
    startTime: '12:00',
    duration: 60,
    status: 'confirmed'
  },
  {
    id: 'lesson-8',
    student: 'Daniel Ross',
    instrument: 'drums',
    teacherId: 'teacher-3',
    roomId: 'room-4',
    date: D(0),
    startTime: '16:00',
    duration: 45,
    status: 'confirmed'
  },
  {
    id: 'lesson-9',
    student: 'Sophie Turner',
    instrument: 'piano',
    teacherId: 'teacher-1',
    roomId: 'room-1',
    date: D(0),
    startTime: '16:30',
    duration: 30,
    status: 'cancelled'
  },
  {
    id: 'lesson-10',
    student: 'Henry Zhao',
    instrument: 'violin',
    teacherId: 'teacher-4',
    roomId: 'room-4',
    date: D(0),
    startTime: '16:30',
    duration: 60,
    status: 'confirmed',
    notes: 'ABRSM Grade 5 mock exam run-through.'
  },
  {
    id: 'lesson-11',
    student: 'Amelia Hart',
    instrument: 'piano',
    teacherId: 'teacher-1',
    roomId: 'room-1',
    date: D(-1),
    startTime: '09:00',
    duration: 60,
    status: 'completed'
  },
  {
    id: 'lesson-12',
    student: 'Theo Nakamura',
    instrument: 'drums',
    teacherId: 'teacher-3',
    roomId: 'room-3',
    date: D(-2),
    startTime: '16:00',
    duration: 60,
    status: 'completed'
  },
  {
    id: 'lesson-13',
    student: 'Grace Okafor',
    instrument: 'piano',
    teacherId: 'teacher-1',
    roomId: 'room-1',
    date: D(1),
    startTime: '10:00',
    duration: 60,
    status: 'confirmed'
  },
  {
    id: 'lesson-14',
    student: 'Noah Fischer',
    instrument: 'guitar',
    teacherId: 'teacher-2',
    roomId: 'room-2',
    date: D(1),
    startTime: '11:30',
    duration: 45,
    status: 'pending'
  },
  {
    id: 'lesson-15',
    student: 'Lucas Meyer',
    instrument: 'violin',
    teacherId: 'teacher-4',
    roomId: 'room-4',
    date: D(1),
    startTime: '15:00',
    duration: 60,
    status: 'confirmed'
  },
  {
    id: 'lesson-16',
    student: 'Leo Park',
    instrument: 'drums',
    teacherId: 'teacher-3',
    roomId: 'room-3',
    date: D(2),
    startTime: '14:00',
    duration: 45,
    status: 'cancelled',
    notes: 'Cancelled by parent - exam week.'
  },
  {
    id: 'lesson-17',
    student: 'Ethan Cole',
    instrument: 'piano',
    teacherId: 'teacher-1',
    roomId: 'room-1',
    date: D(3),
    startTime: '12:00',
    duration: 60,
    status: 'confirmed'
  },
  {
    id: 'lesson-19',
    student: 'Chloe Bennett',
    instrument: 'violin',
    teacherId: 'teacher-4',
    roomId: 'room-4',
    date: D(4),
    startTime: '11:00',
    duration: 60,
    status: 'confirmed'
  }
]

const UserSchedulePage = () => {
  return (
    <div className='flex items-center justify-center px-4 py-6 sm:px-6 lg:px-8'>
      <UserSchedule05 academyName='Harmony Music Academy' teachers={teachers} rooms={rooms} lessons={lessons} />
    </div>
  )
}

export default UserSchedulePage
