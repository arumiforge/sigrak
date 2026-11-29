'use client'

import React, { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import { cn } from '@/lib/utils'
import ScheduleMeetingDialog from '@/components/shadcn-studio/blocks/user-schedule-02/schedule-meeting'

// Types
export type ScheduleEvent = {
  id: string
  title: string
  platform: 'Google Meet' | 'Zoom' | 'Team'
  startTime: string
  endTime: string
  date: string
  description: string
  status: 'upcoming' | 'completed'
  participants: { name: string; avatar: string }[]
}

export type DaySchedule = {
  events: ScheduleEvent[]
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

const ScheduleCard: React.FC<ScheduleCardProps> = ({ scheduleData, months, dayNames }) => {
  const [weekStartDate, setWeekStartDate] = useState(new Date(2025, 2, 2))
  const [selectedDate, setSelectedDate] = useState('2025-03-04')

  const [activeTab, setActiveTab] = useState<'upcoming' | 'all' | 'completed'>('upcoming')

  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'time' | 'name' | 'default'>('default')
  const [carouselApi, setCarouselApi] = useState<any>(null)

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
    return scheduleData[date] || { events: [] }
  }

  const getFilteredEvents = (): ScheduleEvent[] => {
    const daySchedule = getDaySchedule(selectedDate)
    let items: ScheduleEvent[] = [...daySchedule.events]

    // Filter by status based on active tab
    if (activeTab === 'upcoming') {
      items = items.filter(item => item.status === 'upcoming')
    } else if (activeTab === 'completed') {
      items = items.filter(item => item.status === 'completed')
    }

    // 'all' tab shows everything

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

  const getEventCountByType = (type: 'upcoming' | 'all' | 'completed') => {
    const daySchedule = getDaySchedule(selectedDate)
    const allItems = [...daySchedule.events]

    if (type === 'upcoming') return allItems.filter(item => item.status === 'upcoming').length
    if (type === 'completed') return allItems.filter(item => item.status === 'completed').length

    // 'all' returns total count
    return allItems.length
  }

  const getStatusColor = (status: string) => {
    if (status === 'upcoming') return 'text-green-600 dark:text-green-400'
    if (status === 'completed') return 'text-sky-600 dark:text-sky-400'

    return 'text-gray-600'
  }

  const getPlatformIcon = (platform: string) => {
    const icons: Record<string, string> = {
      'Google Meet': 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/user-schedule/image-10.png',
      Zoom: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/user-schedule/image-11.png'
    }

    return icons[platform] || icons['Google Meet']
  }

  return (
    <Card className='w-full max-w-121.5 gap-4'>
      <CardHeader className='grid-rows-auto'>
        <CardTitle className='flex flex-wrap items-center justify-between gap-4'>
          <div className='flex items-center gap-2.5 text-2xl font-semibold'>
            <IconPlaceholder
              lucide='CalendarClockIcon'
              tabler='IconCalendarClock'
              hugeicons='Calendar01Icon'
              phosphor='CalendarIcon'
              remixicon='RiCalendarScheduleLine'
              className='size-7.5'
              strokeWidth={1.4}
            />
            Schedule
          </div>
          <ScheduleMeetingDialog
            trigger={
              <Button variant='outline'>
                <IconPlaceholder
                  lucide='PlusIcon'
                  tabler='IconPlus'
                  hugeicons='PlusSignIcon'
                  phosphor='PlusIcon'
                  remixicon='RiAddLine'
                />
                Add Meeting
              </Button>
            }
          />
        </CardTitle>
      </CardHeader>
      <CardContent className='space-y-4'>
        {/* Month/Year Navigation */}
        <Carousel setApi={setCarouselApi} className='bg-muted mb-4 w-full rounded-lg'>
          <CarouselContent>
            {Array.from({ length: 24 }, (_, i) => {
              const monthIndex = (2 + i) % 12 // Start from March
              const yearOffset = Math.floor((2 + i) / 12)
              const year = 2026 + yearOffset

              return (
                <CarouselItem key={`${year}-${monthIndex}`} className='gap-2.5'>
                  <div className='flex items-center justify-center px-2 py-3'>
                    <h3 className='text-xl font-semibold'>
                      {months[monthIndex]} {year}
                    </h3>
                  </div>
                </CarouselItem>
              )
            })}
          </CarouselContent>
          <div className='bg-muted absolute inset-y-0 left-0 h-13 w-13 rounded-lg'>
            <CarouselPrevious variant='default' className='absolute left-2 rounded-md' />
          </div>
          <div className='bg-muted absolute inset-y-0 right-0 h-13 w-13 rounded-lg'>
            <CarouselNext variant='default' className='absolute right-2 rounded-md' />
          </div>
        </Carousel>

        {/* Days Selection (5-day sliding window) */}
        <div className='relative mb-4 px-2 py-3'>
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
                <CarouselItem key={day.date} className='basis-1/2 pl-2.5 sm:basis-1/5'>
                  <label
                    className={cn(
                      'flex w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-md p-2 transition-colors',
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
          <InputGroup className='input-lg grow'>
            <InputGroupAddon>
              <IconPlaceholder
                lucide='SearchIcon'
                tabler='IconSearch'
                hugeicons='SearchIcon'
                phosphor='MagnifyingGlassIcon'
                remixicon='RiSearchLine'
              />
            </InputGroupAddon>
            <InputGroupInput
              placeholder='Search product...'
              value={searchQuery}
              className='input-lg'
              onChange={e => setSearchQuery(e.target.value)}
            />
          </InputGroup>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='outline' size='icon-lg' className={cn(sortBy !== 'default' && 'text-primary')}>
                <IconPlaceholder
                  lucide='FilterIcon'
                  tabler='IconFilter'
                  hugeicons='FilterIcon'
                  phosphor='Funnel'
                  remixicon='RiFilterLine'
                  className='text-foreground'
                />
              </Button>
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
        <Tabs
          value={activeTab}
          onValueChange={value => setActiveTab(value as 'upcoming' | 'all' | 'completed')}
          className='gap-4'
        >
          <TabsList variant='line' className='w-full border-b px-0'>
            <TabsTrigger value='upcoming'>Upcoming ({getEventCountByType('upcoming')})</TabsTrigger>
            <TabsTrigger value='all'>All ({getEventCountByType('all')})</TabsTrigger>
            <TabsTrigger value='completed'>Completed ({getEventCountByType('completed')})</TabsTrigger>
          </TabsList>

          {/* Events List */}
          <TabsContent value={activeTab}>
            <div className='space-y-4'>
              {filteredEvents.length === 0 ? (
                <div className='text-muted-foreground py-8 text-center text-sm'>No events found for this date</div>
              ) : (
                filteredEvents.map(event => (
                  <Card key={event.id} className='transition-all'>
                    <CardContent className='space-y-2.5'>
                      <div className='mb-1 flex items-start justify-between gap-2.5 max-sm:flex-col'>
                        <div>
                          <Badge
                            className={cn(
                              'bg-card! mb-0.5 rounded-none px-0 py-px text-xs font-medium capitalize',
                              getStatusColor(event.status)
                            )}
                          >
                            {event.status}
                          </Badge>
                          <h3 className='text-xl font-medium'>{event.title}</h3>
                        </div>
                        <Button variant='secondary'>Join</Button>
                      </div>
                      <div className='flex items-center gap-2.5 max-sm:flex-col max-sm:items-start'>
                        <p className='text-muted-foreground text-sm text-nowrap'>
                          {event.startTime} - {event.endTime}, {event.date}
                        </p>
                        <Button size='sm' variant='outline' className='flex gap-1.5 px-2 text-xs'>
                          <img src={getPlatformIcon(event.platform)} alt={event.platform} className='h-3.75 w-auto' />
                          {event.platform}
                        </Button>
                      </div>
                      <div className='flex items-center -space-x-2'>
                        {event.participants.slice(0, 3).map((participant, idx) => (
                          <Avatar
                            key={idx}
                            size='lg'
                            className='ring-background ring-2 transition-all duration-300 ease-in-out hover:z-1 hover:-translate-y-1 hover:shadow-md'
                          >
                            <AvatarImage src={participant.avatar} alt={participant.name} />
                            <AvatarFallback className='text-xs'>
                              {participant.name
                                .split(' ')
                                .map(n => n[0])
                                .join('')}
                            </AvatarFallback>
                          </Avatar>
                        ))}
                        {event.participants.length > 3 && (
                          <Avatar
                            size='lg'
                            className='ring-background ring-2 transition-all duration-300 ease-in-out hover:z-1 hover:-translate-y-1 hover:shadow-md'
                          >
                            <AvatarFallback className='text-xs'>+{event.participants.length - 3}</AvatarFallback>
                          </Avatar>
                        )}
                      </div>
                      <p className='text-muted-foreground text-sm leading-5'>{event.description}</p>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

export default ScheduleCard
