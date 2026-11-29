'use client'

import { useState, type ReactNode } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupInput, InputGroupAddon } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'

import { cn } from '@/lib/utils'

import { formatBytes, useFileUpload } from '@/hooks/use-file-upload'

type Props = {
  trigger: ReactNode
  defaultOpen?: boolean
  className?: string
}

const ScheduleMeetingDialog = ({ defaultOpen = false, trigger, className }: Props) => {
  const [open, setOpen] = useState(defaultOpen)
  const [datePopoverOpen, setDatePopoverOpen] = useState(false)
  const [date, setDate] = useState<Date | undefined>(new Date(2025, 0, 20))

  // const [time, setTime] = useState('11:30 AM')
  const [email, setEmail] = useState('')

  const maxSizeMB = 5
  const maxSize = maxSizeMB * 1024 * 1024
  const maxFiles = 6

  const [
    { files, isDragging, errors },
    { handleDragEnter, handleDragLeave, handleDragOver, handleDrop, openFileDialog, removeFile, getInputProps }
  ] = useFileUpload({
    maxSize,
    multiple: true,
    maxFiles
  })

  // Available avatar pool for random assignment
  const avatarPool = [
    'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png',
    'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png',
    'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-3.png',
    'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-4.png',
    'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-5.png',
    'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-6.png',
    'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-7.png',
    'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-8.png'
  ]

  const [participants, setParticipants] = useState<Array<{ email: string; avatar: string }>>([
    {
      email: 'john.doe@example.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png'
    },
    {
      email: 'jane.smith@example.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png'
    },
    {
      email: 'mike.johnson@example.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-3.png'
    },
    {
      email: 'sarah.williams@example.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-4.png'
    },
    {
      email: 'tom.brown@example.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-5.png'
    },
    {
      email: 'emily.davis@example.com',
      avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-6.png'
    }
  ])

  const handleAddPeople = () => {
    if (email && email.includes('@')) {
      // Get random avatar from pool
      const randomAvatar = avatarPool[Math.floor(Math.random() * avatarPool.length)]

      const newParticipants = [...participants, { email, avatar: randomAvatar }]

      setParticipants(newParticipants)
      console.log('Added participant:', email)
      console.log('Current participants:', newParticipants)
      setEmail('')
    }
  }

  const removeParticipant = (index: number) => {
    const removedEmail = participants[index].email
    const newParticipants = participants.filter((_, i) => i !== index)

    setParticipants(newParticipants)
    console.log('Removed participant:', removedEmail)
    console.log('Current participants:', newParticipants)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild onClick={() => setOpen(true)}>
        {trigger}
      </DialogTrigger>
      <DialogContent
        className={cn(
          'flex max-h-[min(800px,80vh)] flex-col gap-0 p-0 focus-visible:outline-0 sm:max-w-175 [&>[data-slot=dialog-close]>svg]:size-5',
          className
        )}
      >
        <DialogHeader className='gap-1 p-5'>
          <DialogTitle className='text-base leading-6 font-medium'>Schedule Meeting</DialogTitle>
          <DialogDescription className='text-muted-foreground text-sm'>
            Set up your new meeting or plan meeting for later.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className='flex max-h-full flex-col overflow-hidden'>
          <div className='flex flex-col gap-5 p-5 pt-0'>
            {/* Title */}
            <div className='space-y-2'>
              <Label htmlFor='title'>Title</Label>
              <Input id='title' type='text' defaultValue='AI Summit London' />
            </div>

            {/* Description */}
            <div className='space-y-2'>
              <Label htmlFor='description'>Description</Label>
              <Textarea
                id='description'
                rows={3}
                defaultValue='Global leaders gather to explore strategies for economic growth and sustainability, focusing on innovative solutions to tackle climate change and promote green technologies.'
                className='min-h-15 resize-none px-3.5'
              />
            </div>

            {/* Date, Time, Duration */}
            <div className='grid gap-4 sm:grid-cols-3'>
              <div className='space-y-2'>
                <Label htmlFor='date'>Date</Label>
                <Popover open={datePopoverOpen} onOpenChange={setDatePopoverOpen}>
                  <PopoverTrigger asChild>
                    <Button variant='outline' id='date' className='w-full justify-start gap-2 font-normal'>
                      <IconPlaceholder
                        lucide='CalendarIcon'
                        tabler='IconCalendar'
                        hugeicons='Calendar04Icon'
                        phosphor='CalendarBlankIcon'
                        remixicon='RiCalendarLine'
                        className='text-foreground size-4'
                      />
                      {date
                        ? date
                            .toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })
                            .replace(',', '')
                        : 'Select date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className='w-auto overflow-hidden p-0' align='start'>
                    <Calendar
                      mode='single'
                      selected={date}
                      onSelect={date => {
                        setDate(date)
                        setDatePopoverOpen(false)
                      }}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className='w-full space-y-2 sm:max-w-xs'>
                <Label htmlFor='timepicker'>Time</Label>
                <InputGroup>
                  <InputGroupAddon>
                    <IconPlaceholder
                      lucide='Clock8Icon'
                      tabler='IconClockHour8'
                      hugeicons='Clock8'
                      phosphor='ClockIcon'
                      remixicon='RiTimeLine'
                      className='text-foreground'
                    />
                  </InputGroupAddon>
                  <InputGroupInput
                    type='time'
                    id='time-picker'
                    step='1'
                    defaultValue='08:30:00'
                    className='appearance-none [&::-webkit-calendar-picker-indicator]:hidden'
                  />
                </InputGroup>
              </div>

              <div className='space-y-2'>
                <Label htmlFor='duration'>Duration</Label>
                <Select defaultValue='1hr30min'>
                  <SelectTrigger id='duration' className='w-full'>
                    <div className='flex items-center gap-2'>
                      <IconPlaceholder
                        lucide='TimerIcon'
                        tabler='IconStopwatch'
                        hugeicons='StopWatchIcon'
                        phosphor='TimerIcon'
                        remixicon='RiTimerLine'
                        className='text-foreground size-4'
                      />
                      <SelectValue />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value='15min'>15 min</SelectItem>
                      <SelectItem value='30min'>30 min</SelectItem>
                      <SelectItem value='45min'>45 min</SelectItem>
                      <SelectItem value='1hr'>1 hr</SelectItem>
                      <SelectItem value='1hr30min'>1 hr 30 min</SelectItem>
                      <SelectItem value='2hr'>2 hrs</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Platform */}
            <div className='space-y-2'>
              <Label htmlFor='platform'>Platform</Label>
              <Select defaultValue='google-meet'>
                <SelectTrigger id='platform' className='w-full'>
                  <div className='flex items-center gap-2'>
                    <SelectValue />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value='google-meet'>
                      <div className='flex items-center gap-2'>
                        <img
                          src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/user-schedule/image-10.png'
                          alt='Google Meet'
                          className='h-4 w-auto'
                        />
                        Google meet
                      </div>
                    </SelectItem>
                    <SelectItem value='zoom'>
                      <div className='flex items-center gap-2'>
                        <img
                          src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/user-schedule/image-11.png'
                          alt='Zoom'
                          className='h-4 w-auto'
                        />
                        Zoom
                      </div>
                    </SelectItem>
                    <SelectItem value='teams'>
                      <div className='flex items-center gap-2'>
                        <img
                          src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/user-schedule/image-12.png'
                          alt='Teams'
                          className='h-4 w-auto'
                        />
                        Teams
                      </div>
                    </SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            {/* Meeting Link */}
            <div className='space-y-2'>
              <Label htmlFor='meeting-link'>Meeting link</Label>
              <Input
                id='meeting-link'
                type='url'
                placeholder='https://meet.google.com/eer-ftdg-uyf'
                defaultValue='https://meet.google.com/eer-ftdg-uyf'
              />
            </div>

            {/* Add People */}
            <div className='space-y-2'>
              <Label htmlFor='add-people'>Add People</Label>
              <InputGroup>
                <InputGroupInput
                  id='add-people'
                  type='email'
                  placeholder='john-doe@mail.com'
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
                <InputGroupAddon align='inline-end'>
                  <Button variant='secondary' size='xs' onClick={handleAddPeople}>
                    Add People
                  </Button>
                </InputGroupAddon>
              </InputGroup>
              <div className='flex flex-wrap gap-2 pt-2.5'>
                <TooltipProvider>
                  {participants.slice(0, 5).map((participant, idx) => (
                    <div key={idx} className='flex items-center gap-2'>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className='relative w-fit'>
                            <Avatar size='lg' className='ring-background ring-2'>
                              <AvatarImage src={participant.avatar} alt={participant.email} />
                              <AvatarFallback className='text-xs'>
                                {participant.email.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <Button
                              className='absolute -top-px -right-0.5 inline-flex size-3.5 cursor-pointer items-center justify-center rounded-full p-1! focus-visible:outline-none'
                              onClick={() => removeParticipant(idx)}
                            >
                              <IconPlaceholder
                                lucide='XIcon'
                                tabler='IconX'
                                hugeicons='Cancel01Icon'
                                phosphor='XIcon'
                                remixicon='RiCloseLine'
                                className='size-2 rounded-full'
                              />
                              <span className='sr-only'>Remove</span>
                            </Button>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{participant.email}</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  ))}
                  {participants.length > 5 && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Avatar size='lg' className='ring-background ring-2'>
                          <AvatarFallback>+{participants.length - 5}</AvatarFallback>
                        </Avatar>
                      </TooltipTrigger>
                      <TooltipContent>
                        <div className='flex flex-col gap-1'>
                          {participants.slice(5).map((participant, idx) => (
                            <p key={idx}>{participant.email}</p>
                          ))}
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  )}
                </TooltipProvider>
              </div>
            </div>

            {/* Notification & Reminder */}
            <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
              <div className='space-y-2'>
                <Label htmlFor='notification'>Notification</Label>
                <Select defaultValue='email'>
                  <SelectTrigger id='notification' className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value='email'>Email</SelectItem>
                      <SelectItem value='sms'>SMS</SelectItem>
                      <SelectItem value='push'>Push notification</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className='space-y-2'>
                <Label htmlFor='reminder'>Set Reminder</Label>
                <Select defaultValue='1hr'>
                  <SelectTrigger id='reminder' className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value='5min'>5 min before event</SelectItem>
                      <SelectItem value='15min'>15 min before event</SelectItem>
                      <SelectItem value='30min'>30 min before event</SelectItem>
                      <SelectItem value='1hr'>1 hr before event</SelectItem>
                      <SelectItem value='1day'>1 day before event</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Add Attachment */}
            <div className='flex flex-col gap-4'>
              <div>
                <div className='text-foreground mb-1.5 text-base'>Add Attachment</div>
                <div
                  role='button'
                  onDragEnter={handleDragEnter}
                  onDragLeave={handleDragLeave}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  data-dragging={isDragging || undefined}
                  data-files={files.length > 0 || undefined}
                  className='bg-muted has-[input:focus]:ring-ring/50 data-[dragging=true]:bg-accent/50 flex min-h-17 flex-col justify-center gap-4 overflow-hidden rounded-xl p-4 has-[input:focus]:ring-[3px]'
                >
                  <input {...getInputProps()} className='sr-only' aria-label='Upload file' />
                  <Button className='bg-primary/10 text-primary hover:bg-primary/20' size='lg' onClick={openFileDialog}>
                    Select Files
                    <IconPlaceholder
                      lucide='UploadIcon'
                      tabler='IconUpload'
                      hugeicons='Upload01Icon'
                      phosphor='UploadSimpleIcon'
                      remixicon='RiUpload2Line'
                    />
                  </Button>
                  {files.length > 0 && (
                    <div className='flex w-full flex-col gap-4'>
                      <Separator />
                      {files.map(file => {
                        return (
                          <div
                            key={file.id}
                            className='flex items-center justify-between gap-2 transition-opacity duration-300'
                          >
                            <div className='flex flex-wrap items-center gap-2'>
                              <div className='flex items-center gap-2'>
                                <IconPlaceholder
                                  lucide='CircleCheckIcon'
                                  tabler='IconCircleCheck'
                                  hugeicons='CheckmarkCircle02Icon'
                                  phosphor='CheckCircleIcon'
                                  remixicon='RiCheckboxCircleLine'
                                  className='size-4 shrink-0'
                                />
                                <p className='truncate text-sm font-semibold text-ellipsis max-sm:max-w-35 sm:max-w-65 md:max-w-100'>
                                  {file.file instanceof File ? file.file.name : file.file.name}
                                </p>
                              </div>
                              <Badge className='bg-primary/10 text-primary focus-visible:ring-primary/20 border-none px-1.5 focus-visible:outline-none'>
                                {formatBytes(file.file instanceof File ? file.file.size : file.file.size)}
                              </Badge>
                            </div>
                            <Button
                              onClick={() => removeFile(file.id)}
                              variant='ghost'
                              aria-label='remove file'
                              className='size-6'
                            >
                              <IconPlaceholder
                                lucide='Trash2Icon'
                                tabler='IconTrash'
                                hugeicons='Delete02Icon'
                                phosphor='TrashIcon'
                                remixicon='RiDeleteBinLine'
                                className='text-muted-foreground size-5'
                              />
                            </Button>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>

              {errors.length > 0 && (
                <div className='text-destructive flex items-center gap-1 text-xs' role='alert'>
                  <IconPlaceholder
                    lucide='AlertCircleIcon'
                    tabler='IconExclamationCircle'
                    hugeicons='CircleAlert'
                    phosphor='WarningCircleIcon'
                    remixicon='RiErrorWarningLine'
                    className='size-3 shrink-0'
                  />
                  <span>{errors[0]}</span>
                </div>
              )}
            </div>

            <div className='flex gap-4 sm:justify-start'>
              <DialogClose asChild>
                <Button size='lg' variant='outline' className='flex-1'>
                  Cancel
                </Button>
              </DialogClose>
              <DialogClose asChild>
                <Button size='lg' className='flex-1'>
                  Create Meeting
                </Button>
              </DialogClose>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

export default ScheduleMeetingDialog
