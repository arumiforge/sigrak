'use client'

import { useState, type ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogTrigger, DialogTitle, DialogHeader } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'

type OrderSummaryProps = {
  trigger: ReactElement
  defaultOpen?: boolean
  className?: string
  data: {
    id: string
    name: string
    price: number
    image: string
    color: string
    size: string
  }[]
  orderID: number
}

const jobStatusItems = [
  { label: 'Select status...', value: null },
  { label: 'Pending', value: 'pending' },
  { label: 'Running', value: 'running' },
  { label: 'Completed', value: 'completed' },
  { label: 'Failed', value: 'failed' },
  { label: 'Cancelled', value: 'cancelled' },
  { label: 'Quarterly', value: 'quarterly' }
]

const modeItems = [
  { label: 'Select mode...', value: null },
  { label: 'Manual', value: 'manual' },
  { label: 'Automatic', value: 'automatic' },
  { label: 'Scheduled', value: 'scheduled' },
  { label: 'Event Based', value: 'eventBased' },
  { label: 'Recurring', value: 'recurring' }
]

const frequencyItems = [
  { label: 'Select frequency...', value: null },
  { label: 'One Time', value: 'oneTime' },
  { label: 'Hourly', value: 'hourly' },
  { label: 'Daily', value: 'daily' },
  { label: 'Monthly', value: 'monthly' }
]

const scheduleItems = [
  { label: 'Select schedule...', value: null },
  { label: 'Yes', value: 'yes' },
  { label: 'No', value: 'no' },
  { label: 'Unknown', value: 'unknown' },
  { label: 'Inherited', value: 'inherited' }
]

const CategoryFilter = ({ defaultOpen = false, trigger, className }: OrderSummaryProps) => {
  const [open, setOpen] = useState(defaultOpen)
  const [jobStatus, setJobStatus] = useState<string | null>('running')
  const [mode, setMode] = useState<string | null>('automatic')
  const [frequency, setFrequency] = useState<string | null>('daily')
  const [hasSchedule, setHasSchedule] = useState<string | null>('yes')

  const clearAllFilters = () => {
    setJobStatus(null)
    setMode(null)
    setFrequency(null)
    setHasSchedule(null)
  }

  const removeBadge = (filterType: 'jobStatus' | 'mode' | 'frequency' | 'hasSchedule') => {
    switch (filterType) {
      case 'jobStatus':
        setJobStatus(null)
        break
      case 'mode':
        setMode(null)
        break
      case 'frequency':
        setFrequency(null)
        break
      case 'hasSchedule':
        setHasSchedule(null)
        break
    }
  }

  const hasActiveFilters = jobStatus || mode || frequency || hasSchedule

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} onClick={() => setOpen(true)} />
      <DialogContent
        className={cn(
          'flex max-h-[min(900px,95vh)] flex-col p-0 max-sm:max-h-[min(650px,80vh)] md:max-w-180 lg:max-w-197.5 [&>[data-slot=dialog-close]>svg]:size-5',
          className
        )}
      >
        <ScrollArea className='flex max-h-full flex-col overflow-hidden'>
          <div className='p-6'>
            <DialogHeader>
              <DialogTitle className='flex items-center gap-2 py-4 text-xl font-semibold'>
                <IconPlaceholder
                  lucide='FunnelIcon'
                  tabler='IconFilter'
                  hugeicons='FilterIcon'
                  phosphor='FunnelIcon'
                  remixicon='RiFilterLine'
                  className='size-6'
                />
                Advanced Filter
              </DialogTitle>
            </DialogHeader>
            {hasActiveFilters && (
              <div className='flex items-center justify-between gap-4 border-b py-4'>
                <div className='flex flex-wrap items-center gap-2'>
                  {jobStatus && (
                    <Badge variant='secondary' className='h-auto gap-1 rounded-sm border-0 px-3 py-1'>
                      <span className='font-medium capitalize'>{jobStatus}</span>
                      <button
                        onClick={() => removeBadge('jobStatus')}
                        className='ring-offset-background focus:ring-ring rounded-sm focus:ring-2 focus:ring-offset-2 focus:outline-none'
                      >
                        <IconPlaceholder
                          lucide='XIcon'
                          tabler='IconX'
                          hugeicons='Cancel01Icon'
                          phosphor='XIcon'
                          remixicon='RiCloseLine'
                          className='size-3'
                        />
                        <span className='sr-only'>Remove job status filter</span>
                      </button>
                    </Badge>
                  )}
                  {mode && (
                    <Badge variant='secondary' className='h-auto gap-1 rounded-sm border-0 px-3 py-1'>
                      <span className='font-medium capitalize'>{mode}</span>
                      <button
                        onClick={() => removeBadge('mode')}
                        className='ring-offset-background focus:ring-ring ml-0.5 rounded-sm opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-none'
                      >
                        <IconPlaceholder
                          lucide='XIcon'
                          tabler='IconX'
                          hugeicons='Cancel01Icon'
                          phosphor='XIcon'
                          remixicon='RiCloseLine'
                          className='size-3'
                        />
                        <span className='sr-only'>Remove mode filter</span>
                      </button>
                    </Badge>
                  )}
                  {frequency && (
                    <Badge variant='secondary' className='h-auto gap-1 rounded-sm border-0 px-3 py-1'>
                      <span className='font-medium capitalize'>{frequency}</span>
                      <button
                        onClick={() => removeBadge('frequency')}
                        className='ring-offset-background focus:ring-ring ml-0.5 rounded-sm opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-none'
                      >
                        <IconPlaceholder
                          lucide='XIcon'
                          tabler='IconX'
                          hugeicons='Cancel01Icon'
                          phosphor='XIcon'
                          remixicon='RiCloseLine'
                          className='size-3'
                        />
                        <span className='sr-only'>Remove frequency filter</span>
                      </button>
                    </Badge>
                  )}
                  {hasSchedule && (
                    <Badge variant='secondary' className='h-auto gap-1 rounded-sm border-0 px-3 py-1'>
                      <span className='font-medium capitalize'>{hasSchedule}</span>
                      <button
                        onClick={() => removeBadge('hasSchedule')}
                        className='ring-offset-background focus:ring-ring ml-0.5 rounded-sm opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-none'
                      >
                        <IconPlaceholder
                          lucide='XIcon'
                          tabler='IconX'
                          hugeicons='Cancel01Icon'
                          phosphor='XIcon'
                          remixicon='RiCloseLine'
                          className='size-3'
                        />
                        <span className='sr-only'>Remove schedule filter</span>
                      </button>
                    </Badge>
                  )}
                </div>
                <Badge className='bg-destructive/10 [a&]:hover:bg-destructive/5 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 text-destructive h-auto gap-1 rounded-sm border-0 px-3 py-1 focus-visible:outline-none'>
                  <span className='font-medium capitalize'>Clear</span>
                  <button
                    onClick={clearAllFilters}
                    className='ring-offset-background focus:ring-ring rounded-sm focus:ring-2 focus:ring-offset-2 focus:outline-none'
                  >
                    <IconPlaceholder
                      lucide='XIcon'
                      tabler='IconX'
                      hugeicons='Cancel01Icon'
                      phosphor='XIcon'
                      remixicon='RiCloseLine'
                      className='size-3'
                    />
                    <span className='sr-only'>Remove job status filter</span>
                  </button>
                </Badge>
              </div>
            )}
            <div className='flex gap-6 border-b py-4 max-md:flex-col md:items-center'>
              <div className='flex items-center gap-2'>
                <Checkbox id='important' className='size-5' defaultChecked />
                <Label htmlFor='important'>Important</Label>
              </div>
              <div className='flex items-center gap-2'>
                <Checkbox id='toReview' className='size-5' defaultChecked />
                <Label htmlFor='toReview'>To Review</Label>
              </div>
              <div className='flex items-center gap-2'>
                <Checkbox id='notWorking' className='size-5' defaultChecked />
                <Label htmlFor='notWorking'>Not Working</Label>
              </div>
            </div>
            <div className='flex gap-6 border-b py-4 max-md:flex-col md:items-center'>
              <div className='flex w-full flex-col gap-2'>
                <Label htmlFor='jobStatus'>Job Status</Label>
                <Select items={jobStatusItems} value={jobStatus} onValueChange={setJobStatus}>
                  <SelectTrigger id='jobStatus' className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className='data-open:slide-in-from-bottom-8 data-open:zoom-in-100 duration-400'>
                    <SelectGroup>
                      {jobStatusItems.map(item => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div className='flex w-full flex-col gap-2'>
                <Label htmlFor='jobMode'>Mode</Label>
                <Select items={modeItems} value={mode} onValueChange={setMode}>
                  <SelectTrigger id='jobMode' className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className='data-open:slide-in-from-bottom-8 data-open:zoom-in-100 duration-400'>
                    <SelectGroup>
                      {modeItems.map(item => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className='flex gap-6 py-4 max-md:flex-col md:items-center'>
              <div className='flex w-full flex-col gap-2'>
                <Label htmlFor='frequency'>Frequency</Label>
                <Select items={frequencyItems} value={frequency} onValueChange={setFrequency}>
                  <SelectTrigger id='frequency' className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className='data-open:slide-in-from-bottom-8 data-open:zoom-in-100 duration-400'>
                    <SelectGroup>
                      {frequencyItems.map(item => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div className='flex w-full flex-col gap-2'>
                <Label htmlFor='hasSchedule'>Has Schedule</Label>
                <Select items={scheduleItems} value={hasSchedule} onValueChange={setHasSchedule}>
                  <SelectTrigger id='hasSchedule' className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className='data-open:slide-in-from-bottom-8 data-open:zoom-in-100 duration-400'>
                    <SelectGroup>
                      {scheduleItems.map(item => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className='flex gap-4 max-sm:flex-col sm:items-center sm:gap-6'>
              <Button variant='outline' size='lg' className='sm:flex-1'>
                Schedule
              </Button>
              <Button size='lg' className='sm:flex-1'>
                Save
              </Button>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

export default CategoryFilter
