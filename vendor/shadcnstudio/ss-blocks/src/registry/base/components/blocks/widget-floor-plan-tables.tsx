'use client'

import { useEffect, useMemo, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'

import { cn } from '@/lib/utils'

type TableStatus = 'available' | 'occupied' | 'reserved' | 'cleaning'
type TableSection = 'Main Dining' | 'Private Room' | 'Outdoor'

type RestaurantTable = {
  id: string
  number: number
  seats: number
  section: TableSection
  status: TableStatus
  reservedFor?: string
  reservationTime?: string
  guests?: number
  currentOrderId?: string
}

const TABLE_STATUS_LABELS: Record<TableStatus, string> = {
  available: 'Available',
  reserved: 'Reserved',
  occupied: 'Occupied',
  cleaning: 'Cleaning'
}

const STATUS_BADGE_STYLES: Record<TableStatus, string> = {
  available: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
  reserved: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
  occupied: 'bg-destructive/10 text-destructive',
  cleaning: 'bg-sky-600/10 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400'
}

const STATUS_SEAT_COLOR: Record<TableStatus, string> = {
  available: 'bg-green-600/25 dark:bg-green-400/25',
  reserved: 'bg-amber-600/25 dark:bg-amber-400/25',
  occupied: 'bg-destructive/25',
  cleaning: 'bg-sky-600/25 dark:bg-sky-400/25'
}

const FLOOR_LIST: TableSection[] = ['Main Dining', 'Private Room', 'Outdoor']

const STATUS_ITEMS: { value: 'all' | TableStatus; label: string; dot: string }[] = [
  { value: 'all', label: 'All statuses', dot: '' },
  { value: 'available', label: 'Available', dot: 'bg-green-600 dark:bg-green-400' },
  { value: 'reserved', label: 'Reserved', dot: 'bg-amber-600 dark:bg-amber-400' },
  { value: 'occupied', label: 'Occupied', dot: 'bg-destructive' },
  { value: 'cleaning', label: 'Cleaning', dot: 'bg-sky-600 dark:bg-sky-400' }
]

const tablesData: RestaurantTable[] = [
  { id: '1', number: 1, seats: 2, section: 'Main Dining', status: 'available' },
  { id: '2', number: 2, seats: 2, section: 'Main Dining', status: 'occupied', currentOrderId: '#1001' },
  { id: '3', number: 3, seats: 4, section: 'Main Dining', status: 'available' },
  {
    id: '4',
    number: 4,
    seats: 4,
    section: 'Main Dining',
    status: 'reserved',
    reservedFor: 'Bennett Family',
    reservationTime: '19:30',
    guests: 4
  },
  { id: '5', number: 5, seats: 4, section: 'Main Dining', status: 'occupied', currentOrderId: '#1002' },
  { id: '6', number: 6, seats: 6, section: 'Main Dining', status: 'available' },
  { id: '7', number: 7, seats: 6, section: 'Main Dining', status: 'cleaning' },
  {
    id: '8',
    number: 8,
    seats: 8,
    section: 'Main Dining',
    status: 'reserved',
    reservedFor: 'William Thornton',
    reservationTime: '20:30',
    guests: 8
  },
  { id: '9', number: 9, seats: 6, section: 'Private Room', status: 'available' },
  { id: '10', number: 10, seats: 8, section: 'Private Room', status: 'occupied', currentOrderId: '#1003' },
  {
    id: '11',
    number: 11,
    seats: 10,
    section: 'Private Room',
    status: 'reserved',
    reservedFor: 'Hartley Birthday',
    reservationTime: '20:00',
    guests: 10
  },
  { id: '12', number: 12, seats: 12, section: 'Private Room', status: 'available' },
  { id: '13', number: 13, seats: 2, section: 'Outdoor', status: 'available' },
  { id: '14', number: 14, seats: 2, section: 'Outdoor', status: 'occupied', currentOrderId: '#1004' },
  { id: '15', number: 15, seats: 4, section: 'Outdoor', status: 'available' },
  { id: '16', number: 16, seats: 4, section: 'Outdoor', status: 'available' },
  { id: '17', number: 17, seats: 4, section: 'Outdoor', status: 'cleaning' },
  { id: '18', number: 18, seats: 6, section: 'Outdoor', status: 'available' }
]

type ReservationStatus = 'upcoming' | 'seated'

type UpcomingReservation = {
  id: string
  guestName: string
  guestPhone: string
  status: ReservationStatus
  date: string
  time: string
  guests: number
  tableNumber?: number
  notes?: string
}

const RESERVATION_STATUS_LABELS: Record<ReservationStatus, string> = {
  upcoming: 'Upcoming',
  seated: 'Seated'
}

const RESERVATION_STATUS_STYLES: Record<ReservationStatus, string> = {
  upcoming: 'bg-sky-600/10 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400',
  seated: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400'
}

const upcomingReservations: UpcomingReservation[] = [
  {
    id: '1',
    guestName: 'Bennett Family',
    guestPhone: '+1 555 010 2231',
    status: 'upcoming',
    date: '27 Aug 2026',
    time: '7:30 PM',
    guests: 4,
    tableNumber: 4
  },
  {
    id: '2',
    guestName: 'William Thornton',
    guestPhone: '+1 555 010 8842',
    status: 'upcoming',
    date: '27 Aug 2026',
    time: '8:30 PM',
    guests: 8,
    tableNumber: 8
  },
  {
    id: '3',
    guestName: 'Hartley Birthday',
    guestPhone: '+1 555 010 4471',
    status: 'seated',
    date: '27 Aug 2026',
    time: '8:00 PM',
    guests: 10,
    tableNumber: 11,
    notes: 'Birthday cake at 9pm'
  },
  {
    id: '4',
    guestName: 'Maria Gonzalez',
    guestPhone: '+1 555 010 9013',
    status: 'upcoming',
    date: '27 Aug 2026',
    time: '9:00 PM',
    guests: 2
  }
]

const getSeatLayout = (seats: number) => {
  const sideCount = seats > 2 ? 1 : 0
  const tbCount = Math.max(1, Math.floor((seats - sideCount * 2) / 2))

  return { sideCount, tbCount }
}

const FloorTableCard = ({ table }: { table: RestaurantTable }) => {
  const { sideCount, tbCount } = getSeatLayout(table.seats)
  const seatColor = STATUS_SEAT_COLOR[table.status]

  const hasBookingInfo =
    (table.status === 'reserved' && (table.reservedFor || table.reservationTime)) ||
    (table.status === 'occupied' && table.currentOrderId)

  return (
    <div className='bg-card flex flex-col rounded-xl border p-4 transition-shadow hover:shadow-sm'>
      <div className='flex flex-col items-center gap-2 py-2'>
        <div className='flex gap-1.5'>
          {Array.from({ length: tbCount }).map((_, i) => (
            <span key={i} className={cn('h-2 w-7 rounded-full', seatColor)} />
          ))}
        </div>

        <div className='flex w-full items-center justify-center gap-1.5'>
          {sideCount > 0 && <span className={cn('h-8 w-2.5 shrink-0 rounded-full', seatColor)} />}
          <div
            className={cn(
              'border-border flex h-14 rounded-lg border-3',
              table.seats === 6 && 'w-24',
              table.seats <= 5 && 'w-14',
              table.seats > 6 && 'flex-1'
            )}
          />
          {sideCount > 0 && <span className={cn('h-8 w-2.5 shrink-0 rounded-full', seatColor)} />}
        </div>

        <div className='flex gap-1.5'>
          {Array.from({ length: tbCount }).map((_, i) => (
            <span key={i} className={cn('h-2 w-7 rounded-full', seatColor)} />
          ))}
        </div>
      </div>

      <div className='mt-1 text-center'>
        <p className='text-sm font-semibold'>Table {table.number}</p>
        <div className='text-muted-foreground mt-0.5 flex items-center justify-center gap-1 text-xs'>
          <IconPlaceholder
            lucide='UsersIcon'
            tabler='IconUsers'
            hugeicons='UserMultiple03Icon'
            phosphor='UsersIcon'
            remixicon='RiGroupLine'
            className='size-3'
          />
          <span>{table.seats} seats</span>
          <span>·</span>
          <span>{table.section}</span>
        </div>
        <div className='mt-2'>
          <Badge className={cn('rounded-full border-none text-xs', STATUS_BADGE_STYLES[table.status])}>
            {TABLE_STATUS_LABELS[table.status]}
          </Badge>
        </div>
      </div>

      {hasBookingInfo && (
        <>
          <Separator className='mt-3' />
          <div className='mt-2 text-center'>
            {table.status === 'reserved' && (
              <>
                <p className='mx-auto w-40 truncate text-xs font-medium'>{table.reservedFor}</p>
                {table.reservationTime && (
                  <p className='mt-0.5 text-xs text-amber-600 dark:text-amber-400'>
                    {table.reservationTime} · {table.guests} guests
                  </p>
                )}
              </>
            )}
            {table.status === 'occupied' && (
              <p className='text-muted-foreground mx-auto w-40 truncate text-xs'>{table.currentOrderId}</p>
            )}
          </div>
        </>
      )}
    </div>
  )
}

const UpcomingReservationCard = ({ reservation }: { reservation: UpcomingReservation }) => {
  return (
    <div className='flex flex-col gap-3 rounded-xl border p-4'>
      <div className='flex items-start justify-between gap-2'>
        <div className='min-w-0'>
          <p className='truncate font-semibold'>{reservation.guestName}</p>
          <p className='text-muted-foreground truncate text-xs'>{reservation.guestPhone}</p>
        </div>
        <Badge className={cn('rounded-full border-none text-xs', RESERVATION_STATUS_STYLES[reservation.status])}>
          {RESERVATION_STATUS_LABELS[reservation.status]}
        </Badge>
      </div>

      <div className='text-muted-foreground flex flex-wrap gap-x-3 gap-y-1 text-xs'>
        <span className='flex items-center gap-1'>
          <IconPlaceholder
            lucide='CalendarClockIcon'
            tabler='IconCalendarClock'
            hugeicons='Calendar01Icon'
            phosphor='CalendarCheckIcon'
            remixicon='RiCalendarScheduleLine'
            className='size-3.5 shrink-0'
          />
          {reservation.date} · {reservation.time}
        </span>
        <span className='flex items-center gap-1'>
          <IconPlaceholder
            lucide='UsersIcon'
            tabler='IconUsers'
            hugeicons='UserMultiple03Icon'
            phosphor='UsersIcon'
            remixicon='RiGroupLine'
            className='size-3.5 shrink-0'
          />
          {reservation.guests} guests
          {reservation.tableNumber ? ` · Table ${reservation.tableNumber}` : ''}
        </span>
      </div>

      {reservation.notes && <p className='text-muted-foreground line-clamp-1 text-xs'>{reservation.notes}</p>}

      <div className='mt-auto flex gap-2'>
        {reservation.status === 'upcoming' && (
          <Button size='sm' className='h-7 flex-1 text-xs'>
            Seat Guest
          </Button>
        )}
        <Button size='sm' variant='outline' className='h-7 flex-1 text-xs'>
          Edit
        </Button>
      </div>
    </div>
  )
}

const FloorPlanTables = ({ className }: { className?: string }) => {
  const [activeFloor, setActiveFloor] = useState<'all' | TableSection>('all')
  const [activeStatus, setActiveStatus] = useState<'all' | TableStatus>('all')
  const [calOpen, setCalOpen] = useState(false)
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 7, 27))
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const filteredTables = useMemo(
    () =>
      tablesData.filter(
        table =>
          (activeFloor === 'all' || table.section === activeFloor) &&
          (activeStatus === 'all' || table.status === activeStatus)
      ),
    [activeFloor, activeStatus]
  )

  return (
    <div className={cn('@container space-y-4', className)}>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <h1 className='text-xl font-semibold'>Tables</h1>
        <div className='flex items-center gap-2'>
          <Popover open={calOpen} onOpenChange={setCalOpen}>
            <PopoverTrigger render={<Button variant='outline' className='gap-2 px-3' />}>
              <IconPlaceholder
                lucide='CalendarIcon'
                tabler='IconCalendar'
                hugeicons='Calendar04Icon'
                phosphor='CalendarBlankIcon'
                remixicon='RiCalendarLine'
                className='size-4'
              />
              {date?.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
            </PopoverTrigger>
            <PopoverContent className='w-auto p-0' align='end'>
              {mounted && (
                <Calendar
                  mode='single'
                  selected={date}
                  onSelect={selected => {
                    setDate(selected)
                    setCalOpen(false)
                  }}
                />
              )}
            </PopoverContent>
          </Popover>
          <Button>
            <IconPlaceholder
              lucide='PlusCircleIcon'
              tabler='IconCirclePlus'
              hugeicons='PlusSignCircleIcon'
              phosphor='PlusCircleIcon'
              remixicon='RiAddCircleLine'
            />
            New Reservation
          </Button>
          <Button size='icon' variant='outline' aria-label='Table settings'>
            <IconPlaceholder
              lucide='Settings2Icon'
              tabler='IconAdjustmentsHorizontal'
              hugeicons='PreferenceHorizontalIcon'
              phosphor='SlidersHorizontalIcon'
              remixicon='RiEqualizerLine'
            />
          </Button>
        </div>
      </div>

      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div className='flex flex-wrap gap-2'>
          <Button
            size='sm'
            variant={activeFloor === 'all' ? 'default' : 'outline'}
            className='rounded-full px-4'
            onClick={() => setActiveFloor('all')}
          >
            All
          </Button>
          {FLOOR_LIST.map(floor => (
            <Button
              key={floor}
              size='sm'
              variant={activeFloor === floor ? 'default' : 'outline'}
              className='rounded-full px-4'
              onClick={() => setActiveFloor(floor)}
            >
              {floor}
            </Button>
          ))}
        </div>

        <Select
          items={STATUS_ITEMS}
          value={activeStatus}
          onValueChange={value => setActiveStatus(value as 'all' | TableStatus)}
        >
          <SelectTrigger className='w-36'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            <SelectGroup>
              {STATUS_ITEMS.map(({ value, label, dot }) => (
                <SelectItem key={value} value={value}>
                  <span className='flex items-center gap-2'>
                    {dot && <span className={cn('size-2 shrink-0 rounded-full', dot)} />}
                    {label}
                  </span>
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      {filteredTables.length === 0 ? (
        <div className='flex h-48 items-center justify-center rounded-xl border'>
          <p className='text-muted-foreground text-sm'>No tables in this section</p>
        </div>
      ) : (
        <div className='grid grid-cols-1 gap-2 @sm:grid-cols-2 @sm:gap-4 @lg:grid-cols-3 @3xl:grid-cols-5 @5xl:grid-cols-6'>
          {filteredTables.map(table => (
            <FloorTableCard key={table.id} table={table} />
          ))}
        </div>
      )}

      {upcomingReservations.length > 0 && (
        <div className='space-y-3'>
          <h2 className='text-base font-semibold'>Upcoming Reservations</h2>
          <div className='grid grid-cols-1 gap-3 @sm:grid-cols-2 @2xl:grid-cols-3 @4xl:grid-cols-4'>
            {upcomingReservations.map(reservation => (
              <UpcomingReservationCard key={reservation.id} reservation={reservation} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default FloorPlanTables
