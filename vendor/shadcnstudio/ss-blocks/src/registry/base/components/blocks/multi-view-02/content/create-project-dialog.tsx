'use client'

import { useState } from 'react'

import { format } from 'date-fns'
import type { DateRange } from 'react-day-picker'

import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import type {
  Project,
  ProjectGroup,
  ProjectHealthOption,
  ProjectIcons,
  ProjectOption
} from '@/components/shadcn-studio/blocks/multi-view-02/multi-view-02'

const ICON_COLORS = [
  'bg-blue-500/10 text-blue-500',
  'bg-green-500/10 text-green-500',
  'bg-orange-500/10 text-orange-500',
  'bg-red-500/10 text-red-500',
  'bg-purple-500/10 text-purple-500',
  'bg-teal-500/10 text-teal-500'
]

type CreateProjectDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  groups: ProjectGroup[]
  icons: ProjectIcons
  statusOptions: Record<string, ProjectOption>
  priorityOptions: Record<string, ProjectOption>
  defaultHealth: ProjectHealthOption
  onCreate: (groupId: string, project: Project) => void
}

const CreateProjectDialog = ({
  open,
  onOpenChange,
  groups,
  icons,
  statusOptions,
  priorityOptions,
  defaultHealth,
  onCreate
}: CreateProjectDialogProps) => {
  const statusEntries = Object.entries(statusOptions)
  const priorityEntries = Object.entries(priorityOptions)
  const defaultGroupId = groups[0]?.id ?? ''

  const [name, setName] = useState('')
  const [summary, setSummary] = useState('')
  const [color, setColor] = useState(ICON_COLORS[0])
  const [statusKey, setStatusKey] = useState(statusEntries[0]?.[0] ?? '')
  const [priorityKey, setPriorityKey] = useState(priorityEntries[0]?.[0] ?? '')
  const [groupId, setGroupId] = useState(defaultGroupId)
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined)

  const resetForm = () => {
    setName('')
    setSummary('')
    setColor(ICON_COLORS[0])
    setStatusKey(statusEntries[0]?.[0] ?? '')
    setPriorityKey(priorityEntries[0]?.[0] ?? '')
    setGroupId(defaultGroupId)
    setDateRange(undefined)
  }

  const handleCreate = () => {
    const trimmedName = name.trim()

    if (!trimmedName) return

    onCreate(groupId, {
      id: `project-${Date.now()}`,
      name: trimmedName,
      summary: summary.trim(),
      icon: <span className={cn('flex size-5 items-center justify-center rounded-md', color)}>{icons.box}</span>,
      health: defaultHealth,
      priority: priorityOptions[priorityKey],
      status: statusOptions[statusKey],
      targetDate: dateRange?.to ? format(dateRange.to, 'MMM do, yyyy') : undefined,
      dateRange:
        dateRange?.from && dateRange?.to
          ? `${format(dateRange.from, 'MMM d')} → ${format(dateRange.to, 'MMM d, yyyy')}`
          : undefined,
      issues: 0,
      progress: 0
    })

    onOpenChange(false)
    resetForm()
  }

  return (
    <Dialog
      open={open}
      onOpenChange={isOpen => {
        if (!isOpen) resetForm()
        onOpenChange(isOpen)
      }}
    >
      <DialogContent className='sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle>New project</DialogTitle>
        </DialogHeader>

        <div className='flex flex-col gap-4'>
          <div className='flex items-center gap-2'>
            {ICON_COLORS.map(swatch => (
              <button
                key={swatch}
                type='button'
                aria-label='Choose icon color'
                aria-pressed={color === swatch}
                onClick={() => setColor(swatch)}
                className={cn(
                  'flex size-7 items-center justify-center rounded-md outline-none',
                  swatch,
                  color === swatch && 'ring-ring ring-2 ring-offset-2'
                )}
              >
                {icons.box}
              </button>
            ))}
          </div>

          <div className='flex flex-col gap-1.5'>
            <Label htmlFor='new-project-name'>Project name</Label>
            <Input
              id='new-project-name'
              value={name}
              onChange={event => setName(event.target.value)}
              placeholder='Project name'
              autoFocus
            />
          </div>

          <div className='flex flex-col gap-1.5'>
            <Label htmlFor='new-project-summary'>Summary</Label>
            <Input
              id='new-project-summary'
              value={summary}
              onChange={event => setSummary(event.target.value)}
              placeholder='Add a short summary...'
            />
          </div>

          <div className='flex flex-wrap items-center gap-2'>
            <Select value={statusKey} onValueChange={value => value && setStatusKey(value)}>
              <SelectTrigger className='w-auto gap-1.5 text-xs'>
                <SelectValue>
                  <span className='flex items-center gap-1.5'>
                    {statusOptions[statusKey]?.icon}
                    {statusOptions[statusKey]?.label}
                  </span>
                </SelectValue>
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {statusEntries.map(([key, option]) => (
                    <SelectItem key={key} value={key}>
                      {option.icon}
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            <Select value={priorityKey} onValueChange={value => value && setPriorityKey(value)}>
              <SelectTrigger className='w-auto gap-1.5 text-xs'>
                <SelectValue>
                  <span className='flex items-center gap-1.5'>
                    {priorityOptions[priorityKey]?.icon}
                    {priorityOptions[priorityKey]?.label}
                  </span>
                </SelectValue>
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {priorityEntries.map(([key, option]) => (
                    <SelectItem key={key} value={key}>
                      {option.icon}
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            <Select value={groupId} onValueChange={value => value && setGroupId(value)}>
              <SelectTrigger className='w-auto gap-1.5 text-xs'>
                <SelectValue>
                  <span className='flex items-center gap-1.5'>
                    {icons.user}
                    {groups.find(group => group.id === groupId)?.name ?? 'No lead'}
                  </span>
                </SelectValue>
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {groups.map(group => (
                    <SelectItem key={group.id} value={group.id}>
                      {group.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            <Popover>
              <PopoverTrigger render={<Button variant='outline' className='gap-1.5 text-xs font-normal' />}>
                {icons.calendar}
                {dateRange?.from && dateRange?.to
                  ? `${format(dateRange.from, 'MMM d')} → ${format(dateRange.to, 'MMM d')}`
                  : 'Start → Target'}
              </PopoverTrigger>
              <PopoverContent className='w-auto overflow-hidden p-0' align='start'>
                <Calendar mode='range' selected={dateRange} onSelect={setDateRange} />
              </PopoverContent>
            </Popover>
          </div>
        </div>

        <DialogFooter>
          <Button variant='outline' onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={!name.trim()}>
            Create project
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default CreateProjectDialog
