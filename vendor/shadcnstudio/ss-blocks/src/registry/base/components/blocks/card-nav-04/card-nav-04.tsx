'use client'

import React, { useState } from 'react'

import type { UseEmblaCarouselType } from 'embla-carousel-react'

import { Accordion as AccordionPrimitive } from '@base-ui/react/accordion'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import { cn } from '@/lib/utils'
import { Accordion, AccordionItem, AccordionContent } from '@/components/ui/accordion'

// Types
export type ScheduleEvent = {
  id: string
  title: string
  platform?: 'Google Meet' | 'Zoom' | 'Team'
  startTime: string
  endTime: string
  host?: string
  location?: string
  state?: string
  description?: string
  holidayType?: string
  participants?: { name: string; avatar?: string }[]
  expanded?: boolean
}

export type DaySchedule = {
  meetings: ScheduleEvent[]
  events: ScheduleEvent[]
  holidays: ScheduleEvent[]
}

export type DayInfo = {
  dayName: string
  dayNumber: number
  date: string
}

type ScheduleCardProps = {
  scheduleData: Record<string, DaySchedule>
  months: string[]
  dayNames: string[]
}

type CarouselApi = UseEmblaCarouselType[1]

const ScheduleCard: React.FC<ScheduleCardProps> = ({ scheduleData, months, dayNames }) => {
  const [weekStartDate, setWeekStartDate] = useState(new Date(2025, 2, 2))
  const [selectedDate, setSelectedDate] = useState('2025-03-04')
  const [activeTab, setActiveTab] = useState<'meeting' | 'event' | 'holiday'>('meeting')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'time' | 'name' | 'default'>('default')
  const [carouselApi, setCarouselApi] = useState<CarouselApi | null>(null)

  const generateDaysForCarousel = (): DayInfo[] => {
    const days: DayInfo[] = []

    for (let i = 0; i < 60; i++) {
      const date = new Date(weekStartDate)

      date.setDate(weekStartDate.getDate() + i)

      // Format date as YYYY-MM-DD in local timezone (not UTC)
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const dateString = `${year}-${month}-${day}`

      days.push({
        dayName: dayNames[date.getDay()],
        dayNumber: date.getDate(),
        date: dateString
      })
    }

    return days
  }

  const daysInView = generateDaysForCarousel()

  React.useEffect(() => {
    if (!carouselApi) return

    const onSelect = () => {
      const index = carouselApi.selectedScrollSnap()

      // const totalMonths = currentYear * 12 + currentMonth
      const baseMonths = 2025 * 12 + 2 // March 2025 as base (index 0)
      const targetMonths = baseMonths + index

      const newYear = Math.floor(targetMonths / 12)
      const newMonth = targetMonths % 12

      setWeekStartDate(new Date(newYear, newMonth, 1))
    }

    carouselApi.on('select', onSelect)

    return () => {
      carouselApi.off('select', onSelect)
    }
  }, [carouselApi])

  const getDaySchedule = (date: string): DaySchedule => {
    return scheduleData[date] || { meetings: [], events: [], holidays: [] }
  }

  const getFilteredEvents = (): ScheduleEvent[] => {
    const daySchedule = getDaySchedule(selectedDate)
    let items: ScheduleEvent[] = []

    if (activeTab === 'meeting') {
      items = daySchedule.meetings
    } else if (activeTab === 'event') {
      items = daySchedule.events
    } else if (activeTab === 'holiday') {
      items = daySchedule.holidays
    }

    // Filter by search query
    let filtered = items.filter(item => item.title.toLowerCase().includes(searchQuery.toLowerCase()))

    // Sort the results
    if (sortBy === 'time') {
      filtered = [...filtered].sort((a, b) => {
        // Handle "All Day" items - put them first
        if (a.startTime === 'All Day' || a.startTime === '') return -1
        if (b.startTime === 'All Day' || b.startTime === '') return 1

        // Parse time for regular items
        const aMatch = a.startTime.match(/\d+/)
        const bMatch = b.startTime.match(/\d+/)

        if (!aMatch || !bMatch) return 0

        const aHour = parseInt(aMatch[0])
        const bHour = parseInt(bMatch[0])

        return aHour - bHour
      })
    } else if (sortBy === 'name') {
      filtered = [...filtered].sort((a, b) => a.title.localeCompare(b.title))
    }

    return filtered
  }

  const filteredEvents = getFilteredEvents()

  const getEventCountByType = (type: 'meeting' | 'event' | 'holiday') => {
    const daySchedule = getDaySchedule(selectedDate)

    if (type === 'meeting') return daySchedule.meetings.length
    if (type === 'event') return daySchedule.events.length

    return daySchedule.holidays.length
  }

  const getBadgeColor = (type: string, value?: string) => {
    const colors: Record<string, Record<string, string>> = {
      platform: {
        'Google Meet': 'text-sky-600 dark:bg-sky-400/10 dark:text-sky-400 bg-sky-600/10',
        Team: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
        Zoom: 'text-sky-600 dark:bg-sky-400/10 dark:text-sky-400 bg-sky-600/10',
        default: 'text-gray-600'
      },
      host: {
        'Emma Wright': 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
        'Lindsey Workman': 'text-sky-600 dark:bg-sky-400/10 dark:text-sky-400 bg-sky-600/10',
        'Michael Scott': 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
        'Elon Musk': 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
        'Jane Doe': 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
        'Jim Halpert': 'bg-sky-600/10 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400',
        default: 'text-gray-600'
      },
      holidayType: {
        'School Holiday': 'bg-sky-600/10 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400',
        'Company Holiday': 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
        'Cultural Holiday': 'bg-sky-600/10 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400',
        'Religious Holiday': 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
        default: 'text-gray-600'
      }
    }

    return colors[type]?.[value || 'default'] || colors[type]?.default
  }

  const getBadge = (type: 'platform' | 'host' | 'holidayType', value?: string) => {
    if (!value) return null

    const badgeText = {
      platform: `on ${value}`,
      host: `Hosted by ${value}`,
      holidayType: value
    }

    return (
      <Badge className={cn('mb-1.5 px-1.5 py-px text-xs font-medium', getBadgeColor(type, value))}>
        {badgeText[type]}
      </Badge>
    )
  }

  return (
    <Card className='w-full max-w-121.5'>
      <CardHeader>
        <CardTitle className='flex items-center justify-between'>
          <div className='flex items-center gap-2.5 text-2xl font-semibold'>
            <IconPlaceholder
              lucide='CalendarClockIcon'
              tabler='IconCalendarClock'
              hugeicons='Calendar01Icon'
              phosphor='CalendarIcon'
              remixicon='RiCalendarScheduleLine'
              className='size-7.5'
            />
            Schedule
          </div>
          <Button variant='outline'>See All</Button>
        </CardTitle>
      </CardHeader>
      <CardContent className='space-y-6'>
        {/* Month/Year Navigation */}
        <Carousel setApi={setCarouselApi} className='bg-muted mb-3.5 w-full rounded-lg'>
          <CarouselContent>
            {Array.from({ length: 24 }, (_, i) => {
              const monthIndex = (2 + i) % 12 // Start from March
              const yearOffset = Math.floor((2 + i) / 12)
              const year = 2026 + yearOffset

              return (
                <CarouselItem key={`${year}-${monthIndex}`} className='gap-2.5'>
                  <div className='flex items-center justify-center p-2'>
                    <h3 className='text-xl font-semibold'>
                      {months[monthIndex]} {year}
                    </h3>
                  </div>
                </CarouselItem>
              )
            })}
          </CarouselContent>
          <div className='bg-muted absolute inset-y-0 left-0 h-11 w-11 rounded-lg'>
            <CarouselPrevious variant='outline' className='absolute left-2 rounded-md' />
          </div>
          <div className='bg-muted absolute inset-y-0 right-0 h-11 w-11 rounded-lg'>
            <CarouselNext variant='outline' className='absolute right-2 rounded-md' />
          </div>
        </Carousel>

        {/* Days Selection (5-day sliding window) */}
        <div className='relative px-2 py-3'>
          <Carousel
            opts={{
              align: 'start',
              loop: false,
              slidesToScroll: 1
            }}
            className='w-full'
          >
            <CarouselContent className='mx-8'>
              {daysInView.map(day => (
                <CarouselItem key={day.date} className='basis-1/3 pl-2.5 sm:basis-1/5'>
                  <label
                    className={cn(
                      'flex w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-md p-1.75 transition-colors',
                      selectedDate === day.date ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
                    )}
                  >
                    <input
                      type='radio'
                      name='selected-date'
                      value={day.date}
                      checked={selectedDate === day.date}
                      onChange={() => setSelectedDate(day.date)}
                      className='sr-only'
                    />
                    <span
                      className={cn(
                        'text-base',
                        selectedDate === day.date ? 'text-primary-foreground' : 'text-muted-foreground'
                      )}
                    >
                      {day.dayName}
                    </span>
                    <span className='text-sm font-semibold'>{day.dayNumber.toString().padStart(2, '0')}</span>
                  </label>
                </CarouselItem>
              ))}
            </CarouselContent>
            <div className='bg-card absolute inset-y-0 left-0 w-9'>
              <CarouselPrevious className='absolute left-1 rounded-md' />
            </div>
            <div className='bg-card absolute inset-y-0 -right-1 w-9'>
              <CarouselNext className='absolute right-1 rounded-md' />
            </div>
          </Carousel>
        </div>

        {/* Search Bar */}
        <div className='flex gap-3'>
          <div className='relative grow'>
            <IconPlaceholder
              lucide='SearchIcon'
              tabler='IconSearch'
              hugeicons='SearchIcon'
              phosphor='MagnifyingGlassIcon'
              remixicon='RiSearchLine'
              className='text-muted-foreground absolute top-[25%] left-3 size-4'
            />
            <Input
              placeholder='Search schedule...'
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className='input-lg pl-9'
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant='outline'
                  size='icon-lg'
                  className={sortBy !== 'default' ? 'text-primary' : undefined}
                />
              }
            >
              <IconPlaceholder
                lucide='FilterIcon'
                tabler='IconFilter'
                hugeicons='FilterIcon'
                phosphor='Funnel'
                remixicon='RiFilterLine'
                className='text-foreground size-4'
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent className='w-48 p-3' align='end'>
              <div className='space-y-1'>
                <h4 className='mb-2 leading-none font-medium'>Sort by</h4>
                <DropdownMenuItem
                  onClick={() => {
                    setSortBy('default')
                  }}
                  className={cn(
                    'hover:bg-muted w-full rounded-sm px-2 py-1.5 text-left text-sm transition-colors',
                    sortBy === 'default' && 'bg-muted font-medium'
                  )}
                >
                  Default
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    setSortBy('time')
                  }}
                  className={cn(
                    'hover:bg-muted w-full rounded-sm px-2 py-1.5 text-left text-sm transition-colors',
                    sortBy === 'time' && 'bg-muted font-medium'
                  )}
                >
                  By Time
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    setSortBy('name')
                  }}
                  className={cn(
                    'hover:bg-muted w-full rounded-sm px-2 py-1.5 text-left text-sm transition-colors',
                    sortBy === 'name' && 'bg-muted font-medium'
                  )}
                >
                  By Name
                </DropdownMenuItem>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Tabs */}
        <div className='mb-3 grid grid-cols-3 gap-3'>
          {(['meeting', 'event', 'holiday'] as const).map((tab, index) => (
            <div
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'flex cursor-pointer flex-col items-center justify-center rounded-md border p-3 py-1.5 transition-colors',
                activeTab === tab ? 'bg-primary text-primary-foreground' : 'bg-muted'
              )}
            >
              <div className='mb-4 flex w-full items-center justify-between gap-2 text-start'>
                <div
                  className={cn(
                    'flex size-7.5 items-center rounded-sm p-1.5',
                    activeTab === tab ? 'bg-primary-foreground text-foreground' : 'bg-primary/10'
                  )}
                >
                  {index === 0 && (
                    <IconPlaceholder
                      lucide='PresentationIcon'
                      tabler='IconPresentation'
                      hugeicons='Presentation01Icon'
                      phosphor='PresentationIcon'
                      remixicon='RiSlideshow2Line'
                      className='size-4.5'
                    />
                  )}
                  {index === 1 && (
                    <IconPlaceholder
                      lucide='CalendarClockIcon'
                      tabler='IconCalendarClock'
                      hugeicons='Calendar01Icon'
                      phosphor='CalendarIcon'
                      remixicon='RiCalendarScheduleLine'
                      className='size-4.5'
                    />
                  )}
                  {index === 2 && (
                    <IconPlaceholder
                      lucide='BriefcaseBusinessIcon'
                      tabler='IconBriefcase'
                      hugeicons='Briefcase06Icon'
                      phosphor='BriefcaseIcon'
                      remixicon='RiBriefcaseLine'
                      className='size-4.5'
                    />
                  )}
                </div>
                <span className='text-sm font-medium'>{getEventCountByType(tab)}</span>
              </div>
              <span className='mr-auto text-sm font-medium'>{tab.charAt(0).toUpperCase() + tab.slice(1)}</span>
            </div>
          ))}
        </div>

        {/* Events List */}
        <div className='space-y-2.5'>
          {filteredEvents.length === 0 ? (
            <div className='text-muted-foreground py-8 text-center text-sm'>No {activeTab}s found for this date</div>
          ) : activeTab === 'event' ? (
            <Accordion className='space-y-2.5' defaultValue={['item-0']}>
              {filteredEvents.map((event, index) => (
                <AccordionItem
                  value={`item-${index}`}
                  key={index}
                  className='group rounded-md border transition-shadow duration-300 last:border-b'
                >
                  <AccordionPrimitive.Header className='flex'>
                    <AccordionPrimitive.Trigger
                      data-slot='accordion-trigger'
                      className='focus-visible:border-ring focus-visible:ring-ring/50 flex flex-1 items-start justify-between gap-4 rounded-md p-3 text-left text-base font-medium transition-all outline-none focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50 [&[data-state=open]>svg]:rotate-180'
                    >
                      <div className='flex-1 space-y-1'>
                        {getBadge('host', event.host)}
                        <h4 className='text-lg font-medium'>{event.title}</h4>
                        <p className='text-muted-foreground text-xs font-normal'>
                          {event.startTime}
                          {event.endTime && event.startTime !== 'All Day' && event.endTime !== 'All Day'
                            ? ` - ${event.endTime}`
                            : ''}
                          {event.startTime !== 'All Day' && event.startTime !== '' ? ' AM (UTC)' : ''}
                        </p>
                      </div>
                      <IconPlaceholder
                        lucide='ChevronDownIcon'
                        tabler='IconChevronDown'
                        hugeicons='ArrowDown01Icon'
                        phosphor='CaretDownIcon'
                        remixicon='RiArrowDownSLine'
                        className='text-primary bg-primary/10 pointer-events-none size-6 shrink-0 rounded-md stroke-3 p-1.5 transition-all duration-200 in-data-open:rotate-180'
                      />
                    </AccordionPrimitive.Trigger>
                  </AccordionPrimitive.Header>
                  <AccordionContent className='text-foreground p-3 pt-1 text-base leading-relaxed'>
                    {event.location && (
                      <div className='text-foreground flex items-center gap-1.5 text-sm'>
                        <div className='p-1'>
                          <Avatar>
                            <AvatarFallback className='text-foreground bg-primary/10'>
                              <IconPlaceholder
                                lucide='MapPinIcon'
                                tabler='IconMapPin'
                                hugeicons='Location01Icon'
                                phosphor='MapPinIcon'
                                remixicon='RiMapPinLine'
                                className='size-4'
                              />
                            </AvatarFallback>
                          </Avatar>
                        </div>
                        <div className='flex flex-col'>
                          <p className='mb-0! text-sm'>{event.location}</p>
                          <p className='text-muted-foreground text-xs font-medium'>{event.state}</p>
                        </div>
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
            filteredEvents.map(event => (
              <div
                key={event.id}
                className='bg-muted/30 flex items-start justify-between space-y-2.5 rounded-md border p-3 transition-all'
              >
                <div className='mb-0 flex items-start justify-between gap-2'>
                  <div className='flex-1 space-y-1'>
                    {getBadge('platform', event.platform)}
                    {getBadge('host', event.host)}
                    {getBadge('holidayType', event.holidayType)}
                    <h4 className='text-lg font-medium'>{event.title}</h4>
                    <p className='text-muted-foreground text-xs'>
                      {event.startTime}
                      {event.endTime && event.startTime !== 'All Day' && event.endTime !== 'All Day'
                        ? ` - ${event.endTime}`
                        : ''}
                      {event.startTime !== 'All Day' && event.startTime !== '' ? ' AM (UTC)' : ''}
                    </p>
                  </div>
                </div>

                {/* Participants */}
                {event.participants && event.participants.length > 0 && (
                  <AvatarGroup>
                    {event.participants
                      .slice(0, event.expanded ? event.participants.length : 3)
                      .map((participant, idx) => (
                        <Avatar key={idx} className='ring-background'>
                          <AvatarImage src={participant.avatar} alt={participant.name} />
                          <AvatarFallback className='text-xs'>
                            {participant.name
                              .split(' ')
                              .map(n => n[0])
                              .join('')}
                          </AvatarFallback>
                        </Avatar>
                      ))}
                    {!event.expanded && event.participants.length > 3 && (
                      <AvatarGroupCount>+{event.participants.length - 3}</AvatarGroupCount>
                    )}
                  </AvatarGroup>
                )}
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default ScheduleCard
