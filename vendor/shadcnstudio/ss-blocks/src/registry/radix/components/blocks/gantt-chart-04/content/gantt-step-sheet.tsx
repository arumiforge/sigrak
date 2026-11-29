'use client'

// React Imports
import { useEffect, useMemo, useState } from 'react'

// Third-party Imports
import { format, isBefore, parseISO } from 'date-fns'

// Type Imports
import type {
  GanttOwner,
  GanttPhase,
  GanttStep
} from '@/components/shadcn-studio/blocks/gantt-chart-04/gantt-chart-04'
import type {
  GanttStatus,
  GanttStepKind
} from '@/components/shadcn-studio/blocks/gantt-chart-04/content/gantt-configs'

// Component Imports
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import {
  KIND_OPTIONS,
  STATUS_CONFIG,
  STATUS_OPTIONS
} from '@/components/shadcn-studio/blocks/gantt-chart-04/content/gantt-configs'

// Props
type Props = {
  step: GanttStep | null
  open: boolean
  phases: GanttPhase[]
  owners: GanttOwner[]
  steps: GanttStep[]
  defaultPhaseId?: string
  onClose: () => void
  onSave: (step: GanttStep) => void
  onDelete: (stepId: string) => void
}

type Draft = Omit<GanttStep, 'id'>

const today = () => format(new Date(), 'yyyy-MM-dd')

const emptyDraft = (phaseId: string, ownerId: string): Draft => ({
  phaseId,
  ownerId,
  name: '',
  kind: 'task',
  status: 'queued',
  startDate: today(),
  endDate: today(),
  progress: 0,
  dependsOn: [],
  note: ''
})

// A step may only depend on steps that do not (transitively) depend on it, otherwise the chain would loop.
function getDescendantIds(stepId: string, steps: GanttStep[]) {
  const result = new Set<string>()
  const queue = [stepId]

  while (queue.length) {
    const current = queue.pop()

    steps.forEach(candidate => {
      if (candidate.dependsOn.includes(current as string) && !result.has(candidate.id)) {
        result.add(candidate.id)
        queue.push(candidate.id)
      }
    })
  }

  return result
}

// Props
type DateFieldProps = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
}

function GanttDateField({ id, label, value, onChange }: DateFieldProps) {
  // States
  const [open, setOpen] = useState(false)

  // Vars
  const selected = value ? parseISO(value) : undefined

  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button id={id} variant='outline' className='w-full justify-start font-normal'>
            <IconPlaceholder
              lucide='CalendarIcon'
              tabler='IconCalendar'
              hugeicons='Calendar04Icon'
              phosphor='CalendarBlankIcon'
              remixicon='RiCalendarLine'
            />
            {selected ? format(selected, 'PP') : 'Pick a date'}
          </Button>
        </PopoverTrigger>
        <PopoverContent align='start' className='w-auto p-0'>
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
    </Field>
  )
}

export function GanttStepSheet({
  step,
  open,
  phases,
  owners,
  steps,
  defaultPhaseId,
  onClose,
  onSave,
  onDelete
}: Props) {
  // States
  const [draft, setDraft] = useState<Draft>(emptyDraft(defaultPhaseId ?? phases[0]?.id ?? '', owners[0]?.id ?? ''))
  const [error, setError] = useState<string | null>(null)

  // Vars
  const dependencyOptions = useMemo(() => {
    const blocked = step ? getDescendantIds(step.id, steps) : new Set<string>()

    return steps.filter(candidate => candidate.id !== step?.id && !blocked.has(candidate.id))
  }, [step, steps])

  const isMilestone = draft.kind === 'milestone'
  const selectedOwner = owners.find(owner => owner.id === draft.ownerId)
  const selectedPhase = phases.find(phase => phase.id === draft.phaseId)

  const patch = (changes: Partial<Draft>) => setDraft(current => ({ ...current, ...changes }))

  const toggleDependency = (stepId: string) =>
    patch({
      dependsOn: draft.dependsOn.includes(stepId)
        ? draft.dependsOn.filter(id => id !== stepId)
        : [...draft.dependsOn, stepId]
    })

  const handleSave = () => {
    const endDate = isMilestone ? draft.startDate : draft.endDate

    if (!draft.startDate || !endDate) {
      setError('Pick a start and end date')

      return
    }

    if (isBefore(parseISO(endDate), parseISO(draft.startDate))) {
      setError('End date cannot be before the start date')

      return
    }

    const progress =
      draft.status === 'completed' ? 100 : draft.status === 'queued' ? 0 : Math.max(0, Math.min(100, draft.progress))

    onSave({
      ...draft,
      id: step?.id ?? '',
      name: draft.name.trim() || 'Untitled step',
      endDate,
      progress: isMilestone ? (draft.status === 'completed' ? 100 : 0) : progress,
      note: draft.note?.trim() || undefined
    })
  }

  useEffect(() => {
    if (!open) return

    setError(null)

    if (step) {
      setDraft({
        phaseId: step.phaseId,
        ownerId: step.ownerId,
        name: step.name,
        kind: step.kind,
        status: step.status,
        startDate: step.startDate,
        endDate: step.endDate,
        progress: step.progress,
        dependsOn: step.dependsOn,
        note: step.note ?? ''
      })
    } else {
      setDraft(emptyDraft(defaultPhaseId ?? phases[0]?.id ?? '', owners[0]?.id ?? ''))
    }
  }, [step, open, defaultPhaseId, phases, owners])

  return (
    <Sheet open={open} onOpenChange={isOpen => !isOpen && onClose()}>
      <SheetContent className='overflow-y-auto data-[side=right]:w-full data-[side=right]:border-l-0 data-[side=right]:sm:max-w-md'>
        <SheetHeader>
          <SheetTitle>{step ? 'Edit Step' : 'New Step'}</SheetTitle>
          <SheetDescription>
            {step ? 'Update the schedule, status and links of this step.' : 'Add a step to the pipeline.'}
          </SheetDescription>
        </SheetHeader>

        <FieldGroup className='flex-1 gap-3 px-4'>
          {error && (
            <Alert variant='destructive'>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Field>
            <FieldLabel htmlFor='step-name'>Name</FieldLabel>
            <Input id='step-name' value={draft.name} onChange={e => patch({ name: e.target.value })} />
          </Field>

          <div className='grid grid-cols-2 gap-3'>
            <Field>
              <FieldLabel htmlFor='step-phase'>Phase</FieldLabel>
              <Select value={draft.phaseId} onValueChange={value => patch({ phaseId: value as string })}>
                <SelectTrigger id='step-phase' className='w-full'>
                  <SelectValue placeholder='Select phase'>{selectedPhase?.name}</SelectValue>
                </SelectTrigger>
                <SelectContent className='p-1'>
                  {phases.map(phase => (
                    <SelectItem key={phase.id} value={phase.id}>
                      {phase.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor='step-kind'>Type</FieldLabel>
              <Select value={draft.kind} onValueChange={value => patch({ kind: value as GanttStepKind })}>
                <SelectTrigger id='step-kind' className='w-full'>
                  <SelectValue>{KIND_OPTIONS.find(option => option.value === draft.kind)?.label}</SelectValue>
                </SelectTrigger>
                <SelectContent className='p-1'>
                  {KIND_OPTIONS.map(option => (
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
              <FieldLabel htmlFor='step-owner'>Owner</FieldLabel>
              <Select value={draft.ownerId} onValueChange={value => patch({ ownerId: value as string })}>
                <SelectTrigger id='step-owner' className='w-full'>
                  <SelectValue placeholder='Select owner'>
                    {selectedOwner && (
                      <span className='flex items-center gap-2'>
                        <Avatar size='sm'>
                          <AvatarImage src={`${selectedOwner.avatar}?width=32&format=auto`} alt={selectedOwner.name} />
                          <AvatarFallback>{selectedOwner.initials}</AvatarFallback>
                        </Avatar>
                        {selectedOwner.name}
                      </span>
                    )}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className='p-1'>
                  {owners.map(owner => (
                    <SelectItem key={owner.id} value={owner.id}>
                      <span className='flex items-center gap-2'>
                        <Avatar size='sm'>
                          <AvatarImage src={`${owner.avatar}?width=32&format=auto`} alt={owner.name} loading='lazy' />
                          <AvatarFallback>{owner.initials}</AvatarFallback>
                        </Avatar>
                        {owner.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor='step-status'>Status</FieldLabel>
              <Select value={draft.status} onValueChange={value => patch({ status: value as GanttStatus })}>
                <SelectTrigger id='step-status' className='w-full'>
                  <SelectValue>{STATUS_CONFIG[draft.status].label}</SelectValue>
                </SelectTrigger>
                <SelectContent className='p-1'>
                  {STATUS_OPTIONS.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>

          <div className='grid grid-cols-2 gap-3'>
            <GanttDateField
              id='step-start'
              label={isMilestone ? 'Date' : 'Start'}
              value={draft.startDate}
              onChange={startDate => patch({ startDate })}
            />
            {!isMilestone && (
              <GanttDateField
                id='step-end'
                label='End'
                value={draft.endDate}
                onChange={endDate => patch({ endDate })}
              />
            )}
          </div>

          {!isMilestone && (
            <Field>
              <FieldLabel htmlFor='step-progress'>Progress (%)</FieldLabel>
              <Input
                id='step-progress'
                type='number'
                min={0}
                max={100}
                value={draft.progress}
                onChange={e => {
                  const val = e.target.value

                  if (val === '') {
                    patch({ progress: 0 })

                    return
                  }

                  const num = Number(val)

                  if (!Number.isNaN(num)) {
                    patch({ progress: Math.max(0, Math.min(100, Math.round(num))) })
                  }
                }}
              />
            </Field>
          )}

          <Field>
            <FieldLabel>Depends on</FieldLabel>
            {dependencyOptions.length === 0 ? (
              <p className='text-muted-foreground text-sm'>No other steps available.</p>
            ) : (
              <div className='max-h-28 overflow-y-auto rounded-md border p-1'>
                {dependencyOptions.map(option => (
                  <Label key={option.id} className='hover:bg-accent cursor-pointer px-2 py-1.5 font-normal'>
                    <Checkbox
                      checked={draft.dependsOn.includes(option.id)}
                      onCheckedChange={() => toggleDependency(option.id)}
                    />
                    <span className='min-w-0 flex-1 truncate'>{option.name}</span>
                    <Badge variant='outline'>{phases.find(phase => phase.id === option.phaseId)?.code}</Badge>
                  </Label>
                ))}
              </div>
            )}
          </Field>

          <Field>
            <FieldLabel htmlFor='step-note'>Note</FieldLabel>
            <Textarea
              id='step-note'
              placeholder='What this step covers.'
              value={draft.note ?? ''}
              onChange={e => patch({ note: e.target.value })}
            />
          </Field>
        </FieldGroup>

        <SheetFooter className='flex-row justify-end'>
          {step && (
            <Button variant='destructive' className='mr-auto' onClick={() => onDelete(step.id)}>
              Delete
            </Button>
          )}
          <Button variant='outline' onClick={onClose}>
            Discard
          </Button>
          <Button onClick={handleSave}>{step ? 'Save' : 'Create'}</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
