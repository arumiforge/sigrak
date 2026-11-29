'use client'

// React Imports
import { useState } from 'react'

// Third-party Imports
import { addWeeks, format, parseISO } from 'date-fns'

// Component Imports
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Type Imports
import type {
  InstrumentId,
  Lesson,
  LessonStatus,
  Room,
  Teacher
} from '@/components/shadcn-studio/blocks/user-schedule-05/user-schedule-05'

// Data Imports
import {
  DAY_END_HOUR,
  REPEAT_WEEKS,
  DURATION_OPTIONS,
  INSTRUMENTS,
  STATUSES,
  TIME_SLOTS,
  toMinutes,
  formatTime,
  formatDuration,
  getLessonEnd,
  getInstrument,
  getConflictsFor,
  findFreeSlot
} from '@/components/shadcn-studio/blocks/user-schedule-05/content/schedule-configs'

// Props
interface LessonDatePickerProps {
  id: string
  value: string
  onChange: (value: string) => void
}

function LessonDatePicker({ id, value, onChange }: LessonDatePickerProps) {
  // States
  const [open, setOpen] = useState(false)

  // Vars
  const selected = value ? parseISO(value) : undefined

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={<Button variant='outline' id={id} className='w-full cursor-pointer justify-between font-normal' />}
      >
        {selected ? format(selected, 'PPP') : 'Pick a date'}
        <IconPlaceholder
          lucide='CalendarDaysIcon'
          tabler='IconCalendarWeek'
          hugeicons='Calendar03Icon'
          phosphor='CalendarDotsIcon'
          remixicon='RiCalendar2Line'
          className='text-muted-foreground/80 size-4 shrink-0'
        />
      </PopoverTrigger>
      <PopoverContent className='w-auto p-0' align='start'>
        <Calendar
          mode='single'
          selected={selected}
          defaultMonth={selected}
          onSelect={date => {
            if (!date) return

            onChange(format(date, 'yyyy-MM-dd'))
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

interface Draft {
  student: string
  instrument: InstrumentId
  teacherId: string
  roomId: string
  date: string
  startTime: string
  duration: number
  status: LessonStatus
  notes: string
  repeatWeekly: boolean
}

// Props
interface LessonSheetProps {
  open: boolean
  lesson: Lesson | null
  defaults: Partial<Lesson>
  teachers: Teacher[]
  rooms: Room[]
  lessons: Lesson[]
  onOpenChange: (open: boolean) => void
  onSave: (lessons: Lesson[]) => void
  onDelete: (lessonId: string) => void
}

export function LessonSheet({
  open,
  lesson,
  defaults,
  teachers,
  rooms,
  lessons,
  onOpenChange,
  onSave,
  onDelete
}: LessonSheetProps) {
  // States
  const [draft, setDraft] = useState<Draft>(() => {
    const source = lesson ?? defaults

    return {
      student: source.student ?? '',
      instrument: source.instrument ?? 'piano',
      teacherId: source.teacherId ?? teachers[0]?.id ?? '',
      roomId: source.roomId ?? rooms[0]?.id ?? '',
      date: source.date ?? format(new Date(), 'yyyy-MM-dd'),
      startTime: source.startTime ?? '10:00',
      duration: source.duration ?? 60,
      status: source.status ?? 'confirmed',
      notes: source.notes ?? '',
      repeatWeekly: false
    }
  })

  // Vars
  const candidate: Lesson = {
    id: lesson?.id ?? 'draft',
    student: draft.student,
    instrument: draft.instrument,
    teacherId: draft.teacherId,
    roomId: draft.roomId,
    date: draft.date,
    startTime: draft.startTime,
    duration: draft.duration,
    status: draft.status
  }

  const conflicts = getConflictsFor(candidate, lessons)
  const freeSlot = conflicts.length > 0 ? findFreeSlot(candidate, lessons) : null
  const exceedsDay = toMinutes(draft.startTime) + draft.duration > DAY_END_HOUR * 60
  const isValid = draft.student.trim().length > 0 && draft.date.length > 0 && !exceedsDay
  const selectedTeacher = teachers.find(teacher => teacher.id === draft.teacherId)

  const patch = (changes: Partial<Draft>) => setDraft(current => ({ ...current, ...changes }))

  const handleSave = () => {
    if (!isValid) return

    const base: Lesson = {
      ...candidate,
      id: lesson?.id ?? `lesson-${Date.now()}`,
      student: draft.student.trim(),
      notes: draft.notes.trim() || undefined
    }

    onSave(
      lesson || !draft.repeatWeekly
        ? [base]
        : Array.from({ length: REPEAT_WEEKS }, (_, index) => ({
            ...base,
            id: `${base.id}-${index}`,
            date: format(addWeeks(parseISO(draft.date), index), 'yyyy-MM-dd')
          }))
    )
    onOpenChange(false)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className='flex flex-col gap-0 overflow-y-auto data-[side=right]:w-full data-[side=right]:border-l-0 data-[side=right]:sm:max-w-md'>
        <SheetHeader className='border-b'>
          <SheetTitle>{lesson ? 'Edit lesson' : 'New lesson'}</SheetTitle>
          <SheetDescription>
            {lesson
              ? 'Update the details, reassign the teacher or room, or change the status.'
              : 'Book a lesson. Teacher and room availability is checked as you type.'}
          </SheetDescription>
        </SheetHeader>

        <FieldGroup className='flex-1 gap-4 p-4'>
          <Field>
            <FieldLabel htmlFor='lesson-student'>Student</FieldLabel>
            <Input
              id='lesson-student'
              placeholder='e.g. Amelia Hart'
              value={draft.student}
              onChange={event => patch({ student: event.target.value })}
            />
          </Field>

          <div className='grid grid-cols-2 gap-3'>
            <Field>
              <FieldLabel htmlFor='lesson-instrument'>Instrument</FieldLabel>
              <Select value={draft.instrument} onValueChange={value => patch({ instrument: value as InstrumentId })}>
                <SelectTrigger id='lesson-instrument' className='w-full'>
                  <SelectValue>{getInstrument(draft.instrument).label}</SelectValue>
                </SelectTrigger>
                <SelectContent className='p-1'>
                  {INSTRUMENTS.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor='lesson-status'>Status</FieldLabel>
              <Select value={draft.status} onValueChange={value => patch({ status: value as LessonStatus })}>
                <SelectTrigger id='lesson-status' className='w-full'>
                  <SelectValue>{STATUSES.find(option => option.value === draft.status)?.label}</SelectValue>
                </SelectTrigger>
                <SelectContent className='p-1'>
                  {STATUSES.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>

          <div className='grid grid-cols-2 gap-3'>
            <Field>
              <FieldLabel htmlFor='lesson-teacher'>Teacher</FieldLabel>
              <Select value={draft.teacherId} onValueChange={value => patch({ teacherId: value as string })}>
                <SelectTrigger id='lesson-teacher' className='w-full'>
                  <SelectValue>{selectedTeacher?.name}</SelectValue>
                </SelectTrigger>
                <SelectContent className='p-1'>
                  {teachers.map(teacher => (
                    <SelectItem key={teacher.id} value={teacher.id}>
                      {teacher.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor='lesson-room'>Room</FieldLabel>
              <Select value={draft.roomId} onValueChange={value => patch({ roomId: value as string })}>
                <SelectTrigger id='lesson-room' className='w-full'>
                  <SelectValue>{rooms.find(room => room.id === draft.roomId)?.name}</SelectValue>
                </SelectTrigger>
                <SelectContent className='p-1'>
                  {rooms.map(room => (
                    <SelectItem key={room.id} value={room.id}>
                      {room.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>

          <Field>
            <FieldLabel htmlFor='lesson-date'>Date</FieldLabel>
            <LessonDatePicker id='lesson-date' value={draft.date} onChange={value => patch({ date: value })} />
          </Field>

          <div className='grid grid-cols-2 gap-3'>
            <Field>
              <FieldLabel htmlFor='lesson-start'>Start time</FieldLabel>
              <Select value={draft.startTime} onValueChange={value => patch({ startTime: value as string })}>
                <SelectTrigger id='lesson-start' className='w-full'>
                  <SelectValue>{formatTime(draft.startTime)}</SelectValue>
                </SelectTrigger>
                <SelectContent
                  alignItemWithTrigger={false}
                  className='max-h-64 p-1 [scrollbar-width:none] **:[scrollbar-width:none] [&::-webkit-scrollbar]:hidden **:[&::-webkit-scrollbar]:hidden'
                >
                  {TIME_SLOTS.map(slot => (
                    <SelectItem key={slot} value={slot}>
                      {formatTime(slot)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor='lesson-duration'>Duration</FieldLabel>
              <Select value={String(draft.duration)} onValueChange={value => patch({ duration: Number(value) })}>
                <SelectTrigger id='lesson-duration' className='w-full'>
                  <SelectValue>{formatDuration(draft.duration)}</SelectValue>
                </SelectTrigger>
                <SelectContent className='p-1'>
                  {DURATION_OPTIONS.map(option => (
                    <SelectItem key={option} value={String(option)}>
                      {formatDuration(option)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>

          <p className='text-muted-foreground -mt-2 text-xs'>
            {formatTime(draft.startTime)} - {formatTime(getLessonEnd(draft))}
          </p>

          {exceedsDay && (
            <Alert variant='destructive'>
              <AlertDescription>Lessons must finish by {formatTime(`${DAY_END_HOUR}:00`)}.</AlertDescription>
            </Alert>
          )}

          {conflicts.length > 0 && (
            <Alert variant='destructive'>
              <IconPlaceholder
                lucide='TriangleAlertIcon'
                tabler='IconAlertTriangle'
                hugeicons='AlertIcon'
                phosphor='WarningIcon'
                remixicon='RiAlertLine'
                className='size-4'
              />
              <AlertDescription className='flex flex-col items-start gap-2'>
                <span>
                  Clashes with{' '}
                  {conflicts.map(conflict => `${conflict.student} (${formatTime(conflict.startTime)})`).join(', ')}.
                </span>
                {freeSlot && (
                  <Button
                    type='button'
                    variant='outline'
                    size='sm'
                    className='border-destructive/30 bg-background text-foreground hover:border-destructive/50 hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/20 transition-colors'
                    onClick={() => patch({ startTime: freeSlot })}
                  >
                    Use {formatTime(freeSlot)} instead
                  </Button>
                )}
              </AlertDescription>
            </Alert>
          )}

          <Field>
            <FieldLabel htmlFor='lesson-notes'>Notes</FieldLabel>
            <Textarea
              id='lesson-notes'
              rows={3}
              placeholder='Repertoire, exam prep, things to bring...'
              value={draft.notes}
              onChange={event => patch({ notes: event.target.value })}
            />
          </Field>

          {!lesson && (
            <div className='flex items-center justify-between gap-3 rounded-lg border p-3'>
              <div>
                <p className='text-sm font-medium'>Repeat weekly</p>
                <p className='text-muted-foreground text-xs'>Book the next {REPEAT_WEEKS} weeks at the same time.</p>
              </div>
              <Switch checked={draft.repeatWeekly} onCheckedChange={checked => patch({ repeatWeekly: checked })} />
            </div>
          )}
        </FieldGroup>

        <SheetFooter className='flex-row items-center justify-between gap-2 border-t p-4'>
          {lesson ? (
            <Button
              type='button'
              variant='ghost'
              size='sm'
              className='text-destructive hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/20 gap-1.5 transition-colors'
              onClick={() => {
                onDelete(lesson.id)
                onOpenChange(false)
              }}
            >
              <IconPlaceholder
                lucide='Trash2Icon'
                tabler='IconTrash'
                hugeicons='Delete02Icon'
                phosphor='TrashIcon'
                remixicon='RiDeleteBinLine'
                className='size-4'
              />
              Delete
            </Button>
          ) : (
            <span />
          )}
          <div className='flex items-center gap-2'>
            <Button type='button' variant='outline' size='sm' onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type='button' size='sm' disabled={!isValid} onClick={handleSave}>
              {lesson ? 'Save changes' : draft.repeatWeekly ? `Book ${REPEAT_WEEKS} lessons` : 'Book lesson'}
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
