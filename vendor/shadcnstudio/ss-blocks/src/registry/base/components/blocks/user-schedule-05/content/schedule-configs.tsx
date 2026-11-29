// Type Imports
import type {
  InstrumentId,
  Lesson,
  LessonStatus
} from '@/components/shadcn-studio/blocks/user-schedule-05/user-schedule-05'

export interface ConflictPair {
  moving: Lesson
  staying: Lesson
}

export const DAY_START_HOUR = 9
export const DAY_END_HOUR = 19
export const OPEN_MINUTES = (DAY_END_HOUR - DAY_START_HOUR) * 60
export const REPEAT_WEEKS = 4
export const DURATION_OPTIONS = [30, 45, 60, 90]

export const INSTRUMENTS: { value: InstrumentId; label: string; dotClass: string }[] = [
  {
    value: 'piano',
    label: 'Piano',
    dotClass: 'bg-violet-600 dark:bg-violet-400'
  },
  {
    value: 'guitar',
    label: 'Guitar',
    dotClass: 'bg-amber-600 dark:bg-amber-400'
  },
  {
    value: 'drums',
    label: 'Drums',
    dotClass: 'bg-sky-600 dark:bg-sky-400'
  },
  {
    value: 'violin',
    label: 'Violin',
    dotClass: 'bg-emerald-600 dark:bg-emerald-400'
  }
]

export const STATUSES: { value: LessonStatus; label: string }[] = [
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' }
]

export function toMinutes(time: string) {
  const [hours, minutes] = time.split(':').map(Number)

  return hours * 60 + minutes
}

export function toTime(minutes: number) {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}

export const TIME_SLOTS = Array.from({ length: OPEN_MINUTES / 15 }, (_, index) =>
  toTime(DAY_START_HOUR * 60 + index * 15)
)

export function formatTime(time: string) {
  const [hours, minutes] = time.split(':').map(Number)
  const hour = hours % 12 || 12
  const suffix = hours >= 12 ? 'PM' : 'AM'

  return minutes === 0 ? `${hour} ${suffix}` : `${hour}:${String(minutes).padStart(2, '0')} ${suffix}`
}

export function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`

  const rest = minutes % 60

  return rest === 0 ? `${minutes / 60} hr` : `${Math.floor(minutes / 60)} hr ${rest} min`
}

export function getLessonEnd(lesson: Pick<Lesson, 'startTime' | 'duration'>) {
  return toTime(toMinutes(lesson.startTime) + lesson.duration)
}

export function getInstrument(id: InstrumentId) {
  return INSTRUMENTS.find(option => option.value === id) ?? INSTRUMENTS[0]
}

export function getConflictsFor(lesson: Lesson, lessons: Lesson[]) {
  if (lesson.status === 'cancelled') return []

  const start = toMinutes(lesson.startTime)
  const end = start + lesson.duration

  return lessons.filter(
    other =>
      other.id !== lesson.id &&
      other.status !== 'cancelled' &&
      other.date === lesson.date &&
      start < toMinutes(other.startTime) + other.duration &&
      toMinutes(other.startTime) < end &&
      (other.teacherId === lesson.teacherId || other.roomId === lesson.roomId)
  )
}

export function findFreeSlot(lesson: Lesson, lessons: Lesson[]) {
  const original = toMinutes(lesson.startTime)

  return (
    TIME_SLOTS.filter(slot => toMinutes(slot) + lesson.duration <= DAY_END_HOUR * 60 && slot !== lesson.startTime)
      .sort((a, b) => Math.abs(toMinutes(a) - original) - Math.abs(toMinutes(b) - original))
      .find(slot => getConflictsFor({ ...lesson, startTime: slot }, lessons).length === 0) ?? null
  )
}

export function getConflictPairs(lessons: Lesson[], all: Lesson[]) {
  const pairs: ConflictPair[] = []

  lessons.forEach(lesson => {
    getConflictsFor(lesson, all).forEach(other => {
      if (lesson.id > other.id) return

      const lessonLater = toMinutes(lesson.startTime) >= toMinutes(other.startTime)

      pairs.push(lessonLater ? { moving: lesson, staying: other } : { moving: other, staying: lesson })
    })
  })

  return pairs
}
