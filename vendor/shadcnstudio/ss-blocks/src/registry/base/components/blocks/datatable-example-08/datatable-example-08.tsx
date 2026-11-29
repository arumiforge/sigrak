'use client'

import { useMemo, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CircularProgress } from '@/components/ui/circular-progress'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { cn } from '@/lib/utils'

type TrackStatus = 'live' | 'scheduled' | 'in-progress' | 'draft' | 'review'

type LearningTrack = {
  id: string
  name: string
  owner: string
  topic: string
  completed: number
  lessons: number
  session: string
  format: string
  status: TrackStatus
  bookmarked?: boolean
}

const TRACKS: LearningTrack[] = [
  {
    id: 'track-01',
    name: 'UX Research Foundations',
    owner: 'Avery Chen',
    topic: 'User Research',
    completed: 23,
    lessons: 25,
    session: 'May 6 – May 10',
    format: 'Live online session',
    status: 'live',
    bookmarked: true
  },
  {
    id: 'track-02',
    name: 'Advanced Product Writing',
    owner: 'Marcus Lee',
    topic: 'Product',
    completed: 17,
    lessons: 23,
    session: 'May 13 – May 17',
    format: 'Live online session',
    status: 'scheduled'
  },
  {
    id: 'track-03',
    name: 'Design Systems Bootcamp',
    owner: 'Priya Shah',
    topic: 'Design',
    completed: 14,
    lessons: 23,
    session: 'May 20 – May 24',
    format: 'In-person workshop',
    status: 'in-progress',
    bookmarked: true
  },
  {
    id: 'track-04',
    name: 'Motion for Interfaces',
    owner: 'Daniel Kim',
    topic: 'Design',
    completed: 8,
    lessons: 21,
    session: 'May 27 – May 31',
    format: 'Live online session',
    status: 'draft'
  },
  {
    id: 'track-05',
    name: 'Accessibility Essentials',
    owner: 'Renee Park',
    topic: 'Inclusive Design',
    completed: 4,
    lessons: 21,
    session: 'Jun 3 – Jun 7',
    format: 'Live online session',
    status: 'review'
  },
  {
    id: 'track-06',
    name: 'Strategic Leadership',
    owner: 'Jordan Ellis',
    topic: 'Leadership',
    completed: 16,
    lessons: 20,
    session: 'Jun 10 – Jun 14',
    format: 'In-person workshop',
    status: 'scheduled'
  },
  {
    id: 'track-07',
    name: 'Data Storytelling',
    owner: 'Joe Smith',
    topic: 'Analytics',
    completed: 11,
    lessons: 18,
    session: 'Jun 17 – Jun 21',
    format: 'Live online session',
    status: 'in-progress',
    bookmarked: true
  },
  {
    id: 'track-08',
    name: 'Frontend Performance',
    owner: 'Noah Williams',
    topic: 'Engineering',
    completed: 20,
    lessons: 24,
    session: 'Jun 24 – Jun 28',
    format: 'Live online session',
    status: 'live'
  },
  {
    id: 'track-09',
    name: 'Facilitating Workshops',
    owner: 'Sofia Martinez',
    topic: 'Collaboration',
    completed: 6,
    lessons: 16,
    session: 'Jul 1 – Jul 5',
    format: 'In-person workshop',
    status: 'draft'
  },
  {
    id: 'track-10',
    name: 'Inclusive Content Design',
    owner: 'Theo Brooks',
    topic: 'Inclusive Design',
    completed: 13,
    lessons: 19,
    session: 'Jul 8 – Jul 12',
    format: 'Live online session',
    status: 'review'
  },
  {
    id: 'track-11',
    name: 'Product Analytics',
    owner: 'Nina Singh',
    topic: 'Analytics',
    completed: 18,
    lessons: 20,
    session: 'Jul 15 – Jul 19',
    format: 'Live online session',
    status: 'scheduled'
  },
  {
    id: 'track-12',
    name: 'Manager Foundations',
    owner: 'Owen Clark',
    topic: 'Leadership',
    completed: 3,
    lessons: 18,
    session: 'Jul 22 – Jul 26',
    format: 'In-person workshop',
    status: 'draft'
  },
  {
    id: 'track-13',
    name: 'Service Design Fundamentals',
    owner: 'Layla Haddad',
    topic: 'Design',
    completed: 19,
    lessons: 22,
    session: 'Jul 29 – Aug 2',
    format: 'Live online session',
    status: 'live'
  },
  {
    id: 'track-14',
    name: 'API Design Principles',
    owner: 'Ethan Brooks',
    topic: 'Engineering',
    completed: 9,
    lessons: 20,
    session: 'Aug 5 – Aug 9',
    format: 'Live online session',
    status: 'in-progress',
    bookmarked: true
  },
  {
    id: 'track-15',
    name: 'Stakeholder Communication',
    owner: 'Grace Taylor',
    topic: 'Leadership',
    completed: 2,
    lessons: 15,
    session: 'Aug 12 – Aug 16',
    format: 'In-person workshop',
    status: 'draft'
  },
  {
    id: 'track-16',
    name: 'Quantitative UX Research',
    owner: 'Hassan Ali',
    topic: 'User Research',
    completed: 15,
    lessons: 19,
    session: 'Aug 19 – Aug 23',
    format: 'Live online session',
    status: 'scheduled'
  },
  {
    id: 'track-17',
    name: 'Growth Experimentation',
    owner: 'Mei Lin',
    topic: 'Analytics',
    completed: 21,
    lessons: 21,
    session: 'Aug 26 – Aug 30',
    format: 'Live online session',
    status: 'live'
  },
  {
    id: 'track-18',
    name: 'Content Strategy Essentials',
    owner: 'Oliver Grant',
    topic: 'Product',
    completed: 7,
    lessons: 17,
    session: 'Sep 2 – Sep 6',
    format: 'In-person workshop',
    status: 'review'
  },
  {
    id: 'track-19',
    name: 'Design Critique Practice',
    owner: 'Isabella Russo',
    topic: 'Design',
    completed: 12,
    lessons: 18,
    session: 'Sep 9 – Sep 13',
    format: 'Live online session',
    status: 'in-progress'
  },
  {
    id: 'track-20',
    name: 'Inclusive Hiring Practices',
    owner: 'Benjamin Okafor',
    topic: 'Leadership',
    completed: 5,
    lessons: 16,
    session: 'Sep 16 – Sep 20',
    format: 'In-person workshop',
    status: 'draft',
    bookmarked: true
  }
]

const STATUS_OPTIONS: { label: string; value: 'all' | TrackStatus }[] = [
  { label: 'All Statuses', value: 'all' },
  { label: 'Live', value: 'live' },
  { label: 'Scheduled', value: 'scheduled' },
  { label: 'In progress', value: 'in-progress' },
  { label: 'Draft', value: 'draft' },
  { label: 'Review', value: 'review' }
]

const STATUS_STYLE: Record<TrackStatus, string> = {
  live: 'bg-green-600/10 text-green-600 dark:text-green-400',
  scheduled: 'bg-sky-600/10 text-sky-600 dark:text-sky-400',
  'in-progress': 'bg-amber-600/10 text-amber-600 dark:text-amber-400',
  draft: 'bg-violet-600/10 text-violet-600 dark:text-violet-400',
  review: 'bg-destructive/10 text-destructive'
}

const STATUS_LABEL: Record<TrackStatus, string> = {
  live: 'Live',
  scheduled: 'Scheduled',
  'in-progress': 'In progress',
  draft: 'Draft',
  review: 'Review'
}

const PAGE_SIZE = 7

const getProgressColor = (progress: number) => {
  if (progress <= 30) return '#ef4444'
  if (progress <= 60) return '#0284c7'
  if (progress <= 75) return '#d97706'

  return '#16a34a'
}

const getInitials = (name: string) =>
  name
    .split(' ')
    .map(part => part[0])
    .join('')

const AVATAR_COUNT = 20

const getAvatarId = (owner: string) => {
  const hash = owner.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)

  return 74 + (hash % AVATAR_COUNT)
}

const Icon = ({ name, className }: { name: string; className?: string }) => {
  const icons = {
    ArrowDownUpIcon: (
      <IconPlaceholder
        lucide='ArrowDownUpIcon'
        tabler='IconArrowsSort'
        hugeicons='ArrowUpDownIcon'
        phosphor='ArrowsDownUpIcon'
        remixicon='RiArrowUpDownLine'
        className={className}
      />
    ),
    BookmarkIcon: (
      <IconPlaceholder
        lucide='BookmarkIcon'
        tabler='IconBookmark'
        hugeicons='Bookmark02Icon'
        phosphor='BookmarkSimpleIcon'
        remixicon='RiBookmarkLine'
        className={className}
      />
    ),
    CalendarDaysIcon: (
      <IconPlaceholder
        lucide='CalendarDaysIcon'
        tabler='IconCalendar'
        hugeicons='Calendar03Icon'
        phosphor='CalendarBlankIcon'
        remixicon='RiCalendarLine'
        className={className}
      />
    ),
    ChevronLeftIcon: (
      <IconPlaceholder
        lucide='ChevronLeftIcon'
        tabler='IconChevronLeft'
        hugeicons='ArrowLeft01Icon'
        phosphor='CaretLeftIcon'
        remixicon='RiArrowLeftSLine'
        className={className}
      />
    ),
    ChevronRightIcon: (
      <IconPlaceholder
        lucide='ChevronRightIcon'
        tabler='IconChevronRight'
        hugeicons='ArrowRight01Icon'
        phosphor='CaretRightIcon'
        remixicon='RiArrowRightSLine'
        className={className}
      />
    ),
    FileTextIcon: (
      <IconPlaceholder
        lucide='FileTextIcon'
        tabler='IconFileText'
        hugeicons='File02Icon'
        phosphor='FileTextIcon'
        remixicon='RiFileTextLine'
        className={className}
      />
    ),
    MoreHorizontalIcon: (
      <IconPlaceholder
        lucide='MoreHorizontalIcon'
        tabler='IconDots'
        hugeicons='MoreHorizontalIcon'
        phosphor='DotsThreeIcon'
        remixicon='RiMoreLine'
        className={className}
      />
    ),
    PlusIcon: (
      <IconPlaceholder
        lucide='PlusIcon'
        tabler='IconPlus'
        hugeicons='PlusSignIcon'
        phosphor='PlusIcon'
        remixicon='RiAddLine'
        className={className}
      />
    ),
    SearchIcon: (
      <IconPlaceholder
        lucide='SearchIcon'
        tabler='IconSearch'
        hugeicons='Search01Icon'
        phosphor='MagnifyingGlassIcon'
        remixicon='RiSearchLine'
        className={className}
      />
    ),
    SlidersHorizontalIcon: (
      <IconPlaceholder
        lucide='SlidersHorizontalIcon'
        tabler='IconAdjustmentsHorizontal'
        hugeicons='SlidersHorizontalIcon'
        phosphor='SlidersHorizontalIcon'
        remixicon='RiEqualizerLine'
        className={className}
      />
    )
  }

  return icons[name as keyof typeof icons]
}

export default function DatatableExample08() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'all' | TrackStatus>('all')
  const [learningTracks, setLearningTracks] = useState(TRACKS)

  const [bookmarked, setBookmarked] = useState(
    () => new Set(TRACKS.filter(track => track.bookmarked).map(track => track.id))
  )

  const [page, setPage] = useState(1)
  const [newestFirst, setNewestFirst] = useState(true)

  const tracks = useMemo(() => {
    const filtered = learningTracks.filter(
      track =>
        (status === 'all' || track.status === status) &&
        `${track.name} ${track.owner} ${track.topic}`.toLowerCase().includes(query.toLowerCase())
    )

    return newestFirst ? [...filtered].reverse() : filtered
  }, [learningTracks, query, status, newestFirst])

  const totalPages = Math.max(1, Math.ceil(tracks.length / PAGE_SIZE))
  const visibleTracks = tracks.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const rangeStart = tracks.length ? (page - 1) * PAGE_SIZE + 1 : 0
  const rangeEnd = Math.min(page * PAGE_SIZE, tracks.length)

  const updateFilter = (value: 'all' | TrackStatus) => {
    setStatus(value)
    setPage(1)
  }

  const toggleBookmark = (id: string) =>
    setBookmarked(current => {
      const next = new Set(current)

      next.has(id) ? next.delete(id) : next.add(id)

      return next
    })

  const duplicateTrack = (track: LearningTrack) => {
    const id = `track-${Date.now()}`
    const duplicate: LearningTrack = { ...track, id, name: `${track.name} (Copy)`, bookmarked: false }

    const index = learningTracks.findIndex(item => item.id === track.id)
    const next = [...learningTracks]

    // `newestFirst` reverses the list for display, so inserting before the
    // original here is what renders it directly below the original.
    const insertAt = index === -1 ? next.length : newestFirst ? index : index + 1

    next.splice(insertAt, 0, duplicate)
    setLearningTracks(next)

    const visible = next.filter(
      item =>
        (status === 'all' || item.status === status) &&
        `${item.name} ${item.owner} ${item.topic}`.toLowerCase().includes(query.toLowerCase())
    )

    const ordered = newestFirst ? [...visible].reverse() : visible
    const duplicateIndex = ordered.findIndex(item => item.id === id)

    if (duplicateIndex !== -1) setPage(Math.floor(duplicateIndex / PAGE_SIZE) + 1)
  }

  const deleteTrack = (id: string) => {
    setLearningTracks(current => current.filter(track => track.id !== id))
    setBookmarked(current => {
      const next = new Set(current)

      next.delete(id)

      return next
    })
    setPage(current => Math.min(current, Math.max(1, Math.ceil((tracks.length - 1) / PAGE_SIZE))))
  }

  return (
    <div className='bg-sidebar w-full min-w-0 rounded-lg'>
      <div className='flex flex-col gap-0.5 p-4'>
        <div>
          <h1 className='text-2xl font-semibold tracking-tight'>Learning Tracks</h1>
          <p className='text-muted-foreground mt-1 text-sm'>Create and manage learning experiences for your team.</p>
        </div>
      </div>
      <div className='bg-background mx-1 mb-1 min-w-0 overflow-hidden rounded-md border'>
        <div className='flex flex-col gap-3 p-4 xl:flex-row xl:items-center xl:justify-between'>
          <InputGroup className='w-full sm:w-70'>
            <InputGroupAddon>
              <Icon name='SearchIcon' className='text-muted-foreground size-4' />
            </InputGroupAddon>
            <InputGroupInput
              value={query}
              onChange={event => {
                setQuery(event.target.value)
                setPage(1)
              }}
              placeholder='Search tracks...'
              aria-label='Search tracks'
            />
          </InputGroup>
          <div className='flex flex-wrap items-center gap-2 xl:justify-end'>
            <Button
              variant='outline'
              className='gap-2'
              onClick={() => {
                setNewestFirst(current => !current)
                setPage(1)
              }}
            >
              <Icon name='ArrowDownUpIcon' className='size-4' />
              {newestFirst ? 'Newest' : 'Oldest'}
            </Button>
            <Select value={status} onValueChange={value => updateFilter(value as 'all' | TrackStatus)}>
              <SelectTrigger className='w-40 gap-2'>
                <Icon name='SlidersHorizontalIcon' className='size-4' />
                <SelectValue>
                  {(value: string) => STATUS_OPTIONS.find(option => option.value === value)?.label}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className='p-1'>
                {STATUS_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button className='gap-2'>
              <Icon name='PlusIcon' className='size-4' />
              Create Track
            </Button>
          </div>
        </div>

        <div className='min-w-0 border-y'>
          <Table className='table-fixed max-lg:min-w-[960px]'>
            <TableHeader>
              <TableRow className='bg-muted/40 hover:bg-muted/40'>
                <TableHead className='border-r px-5'>Progress</TableHead>
                <TableHead className='border-r'>Track</TableHead>
                <TableHead className='border-r'>Faculty</TableHead>
                <TableHead className='border-r'>Topic</TableHead>
                <TableHead className='border-r'>Lessons</TableHead>
                <TableHead className='border-r'>Next session</TableHead>
                <TableHead className='border-r'>Status</TableHead>
                <TableHead className='text-center'>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleTracks.map(track => {
                const percent = Math.round((track.completed / track.lessons) * 100)
                const isBookmarked = bookmarked.has(track.id)

                return (
                  <TableRow key={track.id}>
                    <TableCell className='overflow-hidden px-5'>
                      <div className='flex'>
                        <CircularProgress
                          size={45}
                          strokeWidth={4}
                          value={percent}
                          showLabel
                          renderLabel={v => `${Math.round(v)}%`}
                          gaugePrimaryColor={getProgressColor(percent)}
                          gaugeSecondaryColor='var(--muted)'
                          progressBgClassName='text-muted'
                          labelClassName='text-xs font-semibold tabular-nums'
                        />
                      </div>
                    </TableCell>
                    <TableCell className='overflow-hidden'>
                      <div className='space-y-1.5 py-1'>
                        <p className='truncate font-medium'>{track.name}</p>
                      </div>
                    </TableCell>
                    <TableCell className='overflow-hidden'>
                      <div className='flex min-w-0 items-center gap-2'>
                        <Avatar size='sm'>
                          <AvatarImage
                            src={`https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${getAvatarId(track.owner)}.png`}
                            alt={track.owner}
                          />
                          <AvatarFallback>{getInitials(track.owner)}</AvatarFallback>
                        </Avatar>
                        <span className='truncate text-sm'>{track.owner}</span>
                      </div>
                    </TableCell>
                    <TableCell className='overflow-hidden'>
                      <p className='truncate text-sm'>{track.topic}</p>
                    </TableCell>
                    <TableCell className='overflow-hidden'>
                      <p className='truncate font-medium tabular-nums'>
                        {track.completed} / {track.lessons}
                      </p>
                      <p className='text-muted-foreground truncate text-xs'>lessons complete</p>
                    </TableCell>
                    <TableCell className='overflow-hidden'>
                      <div className='space-y-1.5 text-sm'>
                        <p className='flex min-w-0 items-center gap-2 font-medium'>
                          <Icon name='CalendarDaysIcon' className='text-muted-foreground size-4' />
                          <span className='truncate'>{track.session}</span>
                        </p>
                        <p className='text-muted-foreground truncate'>{track.format}</p>
                      </div>
                    </TableCell>
                    <TableCell className='overflow-hidden'>
                      <div className='flex justify-center'>
                        <Badge
                          className={cn('h-5 gap-2 rounded-full px-3 py-1 font-medium', STATUS_STYLE[track.status])}
                        >
                          <span className='size-2 rounded-full bg-current' />
                          {STATUS_LABEL[track.status]}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className='flex justify-center gap-1'>
                        <Button variant='ghost' size='icon-sm' aria-label={`Open ${track.name}`}>
                          <Icon name='FileTextIcon' className='size-4' />
                        </Button>
                        <Button
                          variant='ghost'
                          size='icon-sm'
                          aria-label={`${isBookmarked ? 'Remove bookmark from' : 'Bookmark'} ${track.name}`}
                          onClick={() => toggleBookmark(track.id)}
                        >
                          <Icon name='BookmarkIcon' className={cn('size-4', isBookmarked && 'fill-current')} />
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button variant='ghost' size='icon-sm' aria-label={`More actions for ${track.name}`} />
                            }
                          >
                            <Icon name='MoreHorizontalIcon' className='size-4' />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align='end'>
                            <DropdownMenuItem>View details</DropdownMenuItem>
                            <DropdownMenuItem>Edit track</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => duplicateTrack(track)}>Duplicate</DropdownMenuItem>
                            <DropdownMenuItem variant='destructive' onClick={() => deleteTrack(track.id)}>
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
              {!visibleTracks.length && (
                <TableRow>
                  <TableCell colSpan={8} className='text-muted-foreground h-40 text-center'>
                    No learning tracks found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className='flex flex-wrap items-center justify-between gap-3 px-4 py-3'>
          <p className='text-muted-foreground text-sm'>
            Showing {rangeStart}–{rangeEnd} of {tracks.length} tracks
          </p>
          <div className='flex items-center gap-1'>
            <Button
              variant='outline'
              size='icon-sm'
              disabled={page === 1}
              onClick={() => setPage(current => current - 1)}
              aria-label='Previous page'
            >
              <Icon name='ChevronLeftIcon' className='size-4' />
            </Button>
            {Array.from({ length: totalPages }, (_, index) => index + 1).map(number => (
              <Button
                key={number}
                variant={page === number ? 'secondary' : 'ghost'}
                size='icon-sm'
                onClick={() => setPage(number)}
              >
                {number}
              </Button>
            ))}
            <Button
              variant='outline'
              size='icon-sm'
              disabled={page === totalPages}
              onClick={() => setPage(current => current + 1)}
              aria-label='Next page'
            >
              <Icon name='ChevronRightIcon' className='size-4' />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
