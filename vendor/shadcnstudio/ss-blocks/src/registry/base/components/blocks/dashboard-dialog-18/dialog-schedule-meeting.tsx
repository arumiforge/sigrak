'use client'

import { useState, type ReactElement } from 'react'

import type { DateRange } from 'react-day-picker'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

import { formatBytes, useFileUpload } from '@/hooks/use-file-upload'

import { cn } from '@/lib/utils'

type Props = {
  trigger: ReactElement
  defaultOpen?: boolean
  className?: string
}

const membersItems = [
  { label: '5 members', value: '5' },
  { label: '10 members', value: '10' },
  { label: '15 members', value: '15' }
]

const meetItems = [
  { label: 'Zoom meeting', value: 'zoom' },
  { label: 'Google Meet', value: 'google-meet' },
  { label: 'Microsoft Teams', value: 'microsoft-teams' }
]

const ScheduleMeetingDialog = ({ defaultOpen = false, trigger, className }: Props) => {
  const [open, setOpen] = useState(defaultOpen)
  const [repeat, setRepeat] = useState<'weekly' | 'biweekly'>('weekly')
  const [range, setRange] = useState<DateRange | undefined>(undefined)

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

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} onClick={() => setOpen(true)} />
      <DialogContent
        className={cn(
          'flex max-h-[min(915px,95vh)] flex-col gap-0 p-0 max-sm:max-h-[min(650px,80vh)] md:max-w-188 lg:max-w-197.5 [&>[data-slot=dialog-close]>svg]:size-5',
          className
        )}
      >
        <ScrollArea className='flex max-h-full flex-col overflow-hidden'>
          <div className='flex flex-col gap-6 p-6'>
            <DialogHeader>
              <DialogTitle className='text-lg leading-7 font-semibold'>Create New Schedule</DialogTitle>
              <DialogDescription>You can create meeting, event and task</DialogDescription>
            </DialogHeader>

            <div className='grid grid-cols-2 gap-4 md:grid-cols-4'>
              <div className='col-span-2 flex flex-col gap-1.5 md:col-span-4'>
                <Label htmlFor='title'>Title</Label>
                <Input id='title' type='text' placeholder='Add a title' className='input-lg' />
              </div>

              <div className='col-span-2 flex flex-col gap-1.5 md:col-span-3'>
                <span className='font-medium'>Days</span>
                <ToggleGroup
                  defaultValue={['saturday']}
                  multiple
                  className='*:data-[slot=toggle-group-item]:bg-muted *:aria-[pressed=true]:bg-primary! *:aria-[pressed=true]:text-primary-foreground *:data-[slot=toggle-group-item]:size-8 *:data-[slot=toggle-group-item]:rounded-full!'
                >
                  <ToggleGroupItem value='monday'>M</ToggleGroupItem>
                  <ToggleGroupItem value='tuesday'>T</ToggleGroupItem>
                  <ToggleGroupItem value='wednesday'>W</ToggleGroupItem>
                  <ToggleGroupItem value='thursday'>T</ToggleGroupItem>
                  <ToggleGroupItem value='friday'>F</ToggleGroupItem>
                  <ToggleGroupItem value='saturday'>S</ToggleGroupItem>
                  <ToggleGroupItem value='sunday'>S</ToggleGroupItem>
                </ToggleGroup>
              </div>

              <div className='flex flex-col gap-1.5 max-md:col-span-2 md:items-end'>
                <span className='font-medium'>Repeat</span>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        size='lg'
                        className='bg-primary/10 text-primary hover:bg-primary/20 capitalize md:w-max'
                      />
                    }
                  >
                    {repeat}
                    <IconPlaceholder
                      lucide='ChevronDownIcon'
                      tabler='IconChevronDown'
                      hugeicons='ArrowDown01Icon'
                      phosphor='CaretDownIcon'
                      remixicon='RiArrowDownSLine'
                    />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuGroup>
                      <DropdownMenuItem onClick={() => setRepeat('weekly')}>Weekly</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setRepeat('biweekly')}>Biweekly</DropdownMenuItem>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className='col-span-2 flex flex-col gap-1.5'>
                <Label htmlFor='dates'>Date</Label>
                <Popover>
                  <PopoverTrigger
                    render={<Button variant='outline' id='dates' className='w-full justify-start font-normal' />}
                  >
                    <IconPlaceholder
                      lucide='CalendarIcon'
                      tabler='IconCalendar'
                      hugeicons='Calendar04Icon'
                      phosphor='CalendarBlankIcon'
                      remixicon='RiCalendarLine'
                    />
                    {range?.from && range?.to
                      ? `${range.from.toLocaleDateString()} - ${range.to.toLocaleDateString()}`
                      : 'Pick a date'}
                  </PopoverTrigger>
                  <PopoverContent className='w-auto overflow-hidden p-0' align='start'>
                    <Calendar
                      mode='range'
                      selected={range}
                      onSelect={range => {
                        setRange(range)
                      }}
                      disabled={{ before: new Date() }}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className='col-span-2 flex flex-col gap-1.5'>
                <Label htmlFor='timepicker'>Time</Label>
                <div className='relative'>
                  <div className='pointer-events-none absolute inset-y-0 right-0 flex items-center justify-center pr-3 peer-disabled:opacity-50'>
                    <IconPlaceholder
                      lucide='Clock8Icon'
                      tabler='IconClockHour8'
                      hugeicons='Clock8'
                      phosphor='ClockIcon'
                      remixicon='RiTimeLine'
                      className='size-4'
                    />
                    <span className='sr-only'>User</span>
                  </div>
                  <Input
                    type='time'
                    id='time-picker'
                    step='1'
                    defaultValue='08:30:00'
                    className='peer dark:bg-input/30 appearance-none pr-3 [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none'
                  />
                </div>
              </div>

              <div className='col-span-2 flex flex-col gap-1.5 md:col-span-4'>
                <Label htmlFor='description'>Description</Label>
                <Textarea placeholder='Type here' id='description' />
              </div>

              <div className='col-span-2 flex flex-col gap-1.5'>
                <Label htmlFor='members'>Members</Label>
                <Select items={membersItems} defaultValue='10'>
                  <SelectTrigger id='members' className='w-full'>
                    <SelectValue placeholder='Select a member' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {membersItems.map(item => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className='col-span-2 flex flex-col gap-1.5'>
                <Label htmlFor='platform'>Platform</Label>
                <Select items={meetItems} defaultValue='zoom'>
                  <SelectTrigger id='platform' className='w-full'>
                    <SelectValue placeholder='Select a platform' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {meetItems.map(item => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className='space-y-2'>
              <Label htmlFor='upload-attachments' className='text-base font-normal'>
                Upload attachments
              </Label>
              <div className='flex flex-col gap-6'>
                <div
                  role='button'
                  onDragEnter={handleDragEnter}
                  onDragLeave={handleDragLeave}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  data-dragging={isDragging || undefined}
                  data-files={files.length > 0 || undefined}
                  className='bg-muted data-[dragging=true]:bg-accent/50 has-[input:focus]:ring-ring/50 flex min-h-24 flex-col justify-center gap-4 overflow-hidden rounded-xl p-4 has-[input:focus]:ring-[3px]'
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
                            <div className='flex items-center gap-2'>
                              <IconPlaceholder
                                lucide='CircleCheckIcon'
                                tabler='IconCircleCheck'
                                hugeicons='CheckmarkCircle02Icon'
                                phosphor='CheckCircleIcon'
                                remixicon='RiCheckboxCircleLine'
                                className='size-4 shrink-0'
                              />
                              <p className='truncate text-sm font-semibold max-sm:max-w-35'>
                                {file.file instanceof File ? file.file.name : file.file.name}
                              </p>
                              <Badge className='bg-primary/10 focus-visible:ring-primary/20 text-primary border-none focus-visible:outline-none'>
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
            </div>

            <div className='flex flex-row gap-4 sm:justify-end'>
              <DialogClose render={<Button variant='outline' size='lg' />}>Cancel</DialogClose>
              <Button size='lg'>Create Event</Button>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

export default ScheduleMeetingDialog
