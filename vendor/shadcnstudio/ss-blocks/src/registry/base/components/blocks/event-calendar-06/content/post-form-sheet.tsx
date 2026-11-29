'use client'

// React Imports
import { useEffect, useMemo, useState } from 'react'

// Third-party Imports
import { addDays, differenceInCalendarDays, format } from 'date-fns'

// Type Imports
import type {
  Platform,
  Post,
  PostDraft,
  PostLabel,
  PostStatus,
  SocialAccount
} from '@/components/shadcn-studio/blocks/event-calendar-06/event-calendar-06'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'

// Util Imports
import { cn } from '@/lib/utils'
import {
  getPostDate,
  LABELS,
  PLATFORM_LABELS,
  PlatformIcon,
  STATUS_LABELS,
  X_CHARACTER_LIMIT
} from '@/components/shadcn-studio/blocks/event-calendar-06/event-calendar-06'

interface PostFormSheetProps {
  post: Post | null
  accounts: SocialAccount[]
  isOpen: boolean
  currentDate: Date
  anchorDate: Date
  now: Date | null
  defaultDate?: Date
  defaultAccountId?: string
  onClose: () => void
  onSave: (post: PostDraft, date: Date) => void
  onDelete: (id: string) => void
}

const NO_LABEL = 'none'
const DEFAULT_MINUTES = 9 * 60

const PostFormSheet = ({
  post,
  accounts,
  isOpen,
  currentDate,
  anchorDate,
  now,
  defaultDate,
  defaultAccountId,
  onClose,
  onSave,
  onDelete
}: PostFormSheetProps) => {
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '')
  const [content, setContent] = useState('')
  const [platforms, setPlatforms] = useState<Platform[]>([])
  const [date, setDate] = useState<Date>(currentDate)
  const [dateOpen, setDateOpen] = useState(false)
  const [startMinutes, setStartMinutes] = useState(DEFAULT_MINUTES)
  const [label, setLabel] = useState<PostLabel | typeof NO_LABEL>(NO_LABEL)
  const [status, setStatus] = useState<PostStatus>('scheduled')
  const [error, setError] = useState<string | null>(null)

  const account = accounts.find(item => item.id === accountId)

  const accountItems = useMemo(() => accounts.map(item => ({ value: item.id, label: item.name })), [accounts])

  const labelItems = useMemo(
    () => [
      { value: NO_LABEL, label: 'No label' },
      ...(Object.entries(LABELS) as [PostLabel, string][]).map(([value, text]) => ({ value, label: text }))
    ],
    []
  )

  const statusItems = useMemo(
    () => [
      { value: 'scheduled', label: STATUS_LABELS.scheduled },
      { value: 'draft', label: STATUS_LABELS.draft },
      { value: 'published', label: STATUS_LABELS.published }
    ],
    []
  )

  const timeOptions = useMemo(() => {
    const options: { value: string; label: string }[] = []

    for (let minutes = 0; minutes < 24 * 60; minutes += 15) {
      options.push({
        value: String(minutes),
        label: format(new Date(2000, 0, 1, Math.floor(minutes / 60), minutes % 60), 'h:mm a')
      })
    }

    return options
  }, [])

  useEffect(() => {
    if (!isOpen) return

    if (post) {
      setAccountId(post.accountId)
      setContent(post.content)
      setPlatforms(post.platforms)
      setDate(addDays(anchorDate, post.dayOffset))
      setStartMinutes(post.startMinutes)
      setLabel(post.label ?? NO_LABEL)
      setStatus(post.status)
    } else {
      const nextAccount = accounts.find(item => item.id === defaultAccountId) ?? accounts[0]

      setAccountId(nextAccount?.id ?? '')
      setContent('')
      setPlatforms(nextAccount?.platforms ?? [])
      setDate(defaultDate ?? currentDate)
      setStartMinutes(DEFAULT_MINUTES)
      setLabel(NO_LABEL)
      setStatus('scheduled')
    }

    setError(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post, isOpen])

  const handleAccountChange = (id: string) => {
    const nextAccount = accounts.find(item => item.id === id)

    setAccountId(id)
    setPlatforms(nextAccount?.platforms ?? [])
  }

  const togglePlatform = (platform: Platform) =>
    setPlatforms(current =>
      current.includes(platform) ? current.filter(item => item !== platform) : [...current, platform]
    )

  const characterLimit = platforms.includes('x') ? X_CHARACTER_LIMIT : null
  const isOverLimit = characterLimit !== null && content.length > characterLimit

  const handleSave = () => {
    if (!content.trim()) {
      setError('Write something before saving')

      return
    }

    if (!accountId) {
      setError('Select an account')

      return
    }

    if (platforms.length === 0) {
      setError('Select at least one platform')

      return
    }

    if (isOverLimit) {
      setError(`Posts for X can't exceed ${X_CHARACTER_LIMIT} characters`)

      return
    }

    const scheduledAt = getPostDate({ dayOffset: 0, startMinutes }, date)

    const isUnchangedSlot =
      post && post.startMinutes === startMinutes && post.dayOffset === differenceInCalendarDays(date, anchorDate)

    if (status === 'scheduled' && now && scheduledAt <= now && !isUnchangedSlot) {
      setError('Pick a future time for a scheduled post')

      return
    }

    onSave(
      {
        id: post?.id ?? '',
        accountId,
        content: content.trim(),
        platforms,
        status,
        startMinutes,
        label: label === NO_LABEL ? undefined : label,
        metrics: post?.metrics
      },
      date
    )
  }

  return (
    <Sheet open={isOpen} onOpenChange={open => !open && onClose()}>
      <SheetContent className='flex flex-col gap-0' style={{ maxWidth: 400 }}>
        <SheetHeader>
          <SheetTitle>{post ? 'Edit Post' : 'New Post'}</SheetTitle>
          <SheetDescription className='sr-only'>
            {post ? 'Edit the details of this post' : 'Create and schedule a new post'}
          </SheetDescription>
        </SheetHeader>

        <div className='flex-1 overflow-x-hidden overflow-y-auto px-4'>
          {error && <div className='bg-destructive/15 text-destructive mb-4 rounded-md px-3 py-2 text-sm'>{error}</div>}

          <div className='grid gap-4'>
            <div className='*:not-first:mt-1.5'>
              <Label htmlFor='account'>Account</Label>
              <Select items={accountItems} value={accountId} onValueChange={value => handleAccountChange(value ?? '')}>
                <SelectTrigger id='account' className='w-full'>
                  <SelectValue placeholder='Select account' />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false} className='p-1.5'>
                  {accounts.map(item => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className='*:not-first:mt-1.5'>
              <Label htmlFor='content'>Content</Label>
              <Textarea
                id='content'
                value={content}
                onChange={e => setContent(e.target.value)}
                rows={5}
                placeholder="What's on your mind?"
                aria-invalid={isOverLimit}
                className='max-h-64 min-h-32 resize-none overflow-y-auto wrap-anywhere'
              />
              {characterLimit !== null && (
                <p
                  className={cn(
                    'text-end text-xs tabular-nums',
                    isOverLimit ? 'text-destructive' : 'text-muted-foreground'
                  )}
                >
                  {content.length}/{characterLimit}
                </p>
              )}
            </div>

            <div className='*:not-first:mt-1.5'>
              <Label>Platforms</Label>
              <div className='flex flex-wrap gap-3'>
                {account?.platforms.map(platform => (
                  <div key={platform} className='flex items-center gap-2'>
                    <Checkbox
                      id={`platform-${platform}`}
                      checked={platforms.includes(platform)}
                      onCheckedChange={() => togglePlatform(platform)}
                    />
                    <Label htmlFor={`platform-${platform}`} aria-label={PLATFORM_LABELS[platform]}>
                      <PlatformIcon platform={platform} className='size-4' />
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div className='flex gap-4'>
              <div className='flex-1 *:not-first:mt-1.5'>
                <Label htmlFor='date'>Date</Label>
                <Popover open={dateOpen} onOpenChange={setDateOpen}>
                  <PopoverTrigger
                    render={
                      <Button
                        id='date'
                        variant='outline'
                        className='bg-background hover:bg-background border-input w-full justify-between px-3 font-normal'
                      >
                        <span className='truncate'>{format(date, 'MMM d, yyyy')}</span>
                        <IconPlaceholder
                          lucide='CalendarDaysIcon'
                          tabler='IconCalendarWeek'
                          hugeicons='Calendar03Icon'
                          phosphor='CalendarDotsIcon'
                          remixicon='RiCalendar2Line'
                          className='text-muted-foreground/80 size-4 shrink-0'
                        />
                      </Button>
                    }
                  />
                  <PopoverContent className='w-auto p-0' align='start'>
                    <Calendar
                      mode='single'
                      selected={date}
                      defaultMonth={date}
                      onSelect={selected => {
                        if (selected) {
                          setDate(selected)
                          setDateOpen(false)
                        }
                      }}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className='flex-1 *:not-first:mt-1.5'>
                <Label htmlFor='time'>Time</Label>
                <Select
                  items={timeOptions}
                  value={String(startMinutes)}
                  onValueChange={value => {
                    const parsed = Number(value)

                    if (Number.isFinite(parsed)) setStartMinutes(parsed)
                  }}
                >
                  <SelectTrigger id='time' className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false} className='max-h-60 p-1.5'>
                    {timeOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className='flex gap-4'>
              <div className='flex-1 *:not-first:mt-1.5'>
                <Label htmlFor='label'>Label</Label>
                <Select
                  items={labelItems}
                  value={label}
                  onValueChange={value => setLabel((value ?? NO_LABEL) as PostLabel | typeof NO_LABEL)}
                >
                  <SelectTrigger id='label' className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false} className='p-1.5'>
                    <SelectItem value={NO_LABEL}>No label</SelectItem>
                    {Object.entries(LABELS).map(([value, text]) => (
                      <SelectItem key={value} value={value}>
                        {text}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className='flex-1 *:not-first:mt-1.5'>
                <Label htmlFor='status'>Status</Label>
                <Select
                  items={statusItems}
                  value={status}
                  onValueChange={value => setStatus((value ?? 'scheduled') as PostStatus)}
                >
                  <SelectTrigger id='status' className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false} className='p-1.5'>
                    <SelectItem value='scheduled'>{STATUS_LABELS.scheduled}</SelectItem>
                    <SelectItem value='draft'>{STATUS_LABELS.draft}</SelectItem>
                    {post?.status === 'published' && (
                      <SelectItem value='published'>{STATUS_LABELS.published}</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>

        <SheetFooter className='flex-row sm:justify-between'>
          {post && (
            <Button variant='destructive' size='icon' onClick={() => onDelete(post.id)} aria-label='Delete post'>
              <IconPlaceholder
                lucide='Trash2Icon'
                tabler='IconTrash'
                hugeicons='Delete02Icon'
                phosphor='TrashIcon'
                remixicon='RiDeleteBinLine'
                className='size-4'
              />
            </Button>
          )}
          <div className='flex flex-1 justify-end gap-2'>
            <Button variant='outline' onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave}>{post ? 'Save' : status === 'draft' ? 'Save Draft' : 'Schedule'}</Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

export default PostFormSheet
