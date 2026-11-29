'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Rating } from '@/components/ui/rating'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  pipelineCompanies,
  pipelineOwners,
  tagOptions,
  type DealTag,
  type PipelineCompany,
  type PipelineDeal,
  type PipelineOwner
} from '@/components/shadcn-studio/blocks/kanban-app-06/content/pipeline-configs'

// Util Imports
import { cn } from '@/lib/utils'

const unassigned = 'unassigned'
const noCompany = 'none'

const ownerItems = [
  { value: unassigned, label: 'Unassigned' },
  ...pipelineOwners.map(owner => ({ value: owner.name, label: owner.name }))
]

const companyItems = [
  { value: noCompany, label: 'No company' },
  ...pipelineCompanies.map(company => ({ value: company.name, label: company.name }))
]

function NextStepDatePicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  // States
  const [open, setOpen] = useState(false)

  // Vars
  const selected = value ? new Date(value) : undefined

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant='outline'
            id='deal-next-date'
            className={cn('w-full cursor-pointer justify-between font-normal', !value && 'text-muted-foreground')}
          />
        }
      >
        {selected ? selected.toLocaleDateString() : 'Pick a date'}
        <IconPlaceholder
          lucide='CalendarDaysIcon'
          tabler='IconCalendarWeek'
          hugeicons='Calendar03Icon'
          phosphor='CalendarDotsIcon'
          remixicon='RiCalendar2Line'
          className='text-muted-foreground/80 size-4 shrink-0'
        />
      </PopoverTrigger>
      <PopoverContent className='w-auto p-0' align='start'>
        <Calendar
          mode='single'
          selected={selected}
          defaultMonth={selected}
          onSelect={date => {
            onChange(date ? date.toISOString() : '')
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

interface PipelineFormDialogProps {
  deal: PipelineDeal | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (updates: Partial<Omit<PipelineDeal, 'id'>>) => void
  onDelete: (dealId: string) => void
}

function PipelineFormDialogContent({
  deal,
  onOpenChange,
  onSave,
  onDelete
}: {
  deal: PipelineDeal
  onOpenChange: (open: boolean) => void
  onSave: (updates: Partial<Omit<PipelineDeal, 'id'>>) => void
  onDelete: (dealId: string) => void
}) {
  // States
  const [companyName, setCompanyName] = useState(deal.name || noCompany)
  const [tag, setTag] = useState<string>(deal.tag)
  const [amount, setAmount] = useState(deal.amount ? String(deal.amount) : '')
  const [description, setDescription] = useState(deal.description ?? '')
  const [nextStep, setNextStep] = useState(deal.nextStep ?? '')
  const [nextStepDate, setNextStepDate] = useState(deal.nextStepDate ?? '')
  const [ownerName, setOwnerName] = useState(deal.ownerName ?? unassigned)
  const [rating, setRating] = useState(deal.rating ?? 0)
  const [dueLabel, setDueLabel] = useState(deal.dueLabel ?? '')

  function handleDelete() {
    onDelete(deal.id)
    onOpenChange(false)
  }

  function handleSave() {
    if (companyName === noCompany) return

    const company: PipelineCompany | undefined = pipelineCompanies.find(item => item.name === companyName)
    const owner: PipelineOwner | undefined = pipelineOwners.find(item => item.name === ownerName)

    onSave({
      name: company?.name ?? companyName,
      companyLogo: company?.logo,
      tag: tag as DealTag,
      amount: amount ? Number(amount) : undefined,
      description: description.trim() || undefined,
      nextStep: nextStep.trim() || undefined,
      nextStepDate: nextStepDate || undefined,
      ownerName: owner?.name,
      ownerAvatar: owner?.avatar,
      rating: rating || undefined,
      dueLabel: dueLabel.trim() || undefined
    })
  }

  return (
    <DialogContent className='sm:max-w-md'>
      <DialogHeader>
        <DialogTitle>Deal details</DialogTitle>
        <DialogDescription>Update the pipeline deal below.</DialogDescription>
      </DialogHeader>

      <div className='grid gap-4 py-2'>
        <div className='grid grid-cols-2 gap-4'>
          <div className='grid gap-2'>
            <Label htmlFor='deal-company'>Company</Label>
            <Select
              items={companyItems}
              value={companyName}
              onValueChange={value => setCompanyName(value ?? noCompany)}
            >
              <SelectTrigger id='deal-company' className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {companyItems.map(item => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className='grid gap-2'>
            <Label htmlFor='deal-tag'>Tag</Label>
            <Select items={tagOptions} value={tag} onValueChange={value => setTag(value ?? deal.tag)}>
              <SelectTrigger id='deal-tag' className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {tagOptions.map(item => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className='grid gap-2'>
          <Label htmlFor='deal-amount'>Amount</Label>
          <Input
            id='deal-amount'
            type='number'
            min={0}
            value={amount}
            onChange={e => setAmount(e.target.value)}
            placeholder='0'
          />
        </div>

        <div className='grid gap-2'>
          <Label htmlFor='deal-description'>Description</Label>
          <Input
            id='deal-description'
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder='Short deal summary'
          />
        </div>

        <div className='grid grid-cols-2 gap-4'>
          <div className='grid gap-2'>
            <Label htmlFor='deal-next-step'>Next step</Label>
            <Input
              id='deal-next-step'
              value={nextStep}
              onChange={e => setNextStep(e.target.value)}
              placeholder='Next step'
            />
          </div>

          <div className='grid gap-2'>
            <Label htmlFor='deal-next-date'>Next step date</Label>
            <NextStepDatePicker value={nextStepDate} onChange={setNextStepDate} />
          </div>
        </div>

        <div className='grid grid-cols-2 gap-4'>
          <div className='grid gap-2'>
            <Label htmlFor='deal-owner'>Owner</Label>
            <Select items={ownerItems} value={ownerName} onValueChange={value => setOwnerName(value ?? unassigned)}>
              <SelectTrigger id='deal-owner' className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {ownerItems.map(item => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className='grid gap-2'>
            <Label htmlFor='deal-due-label'>Due label</Label>
            <Input
              id='deal-due-label'
              value={dueLabel}
              onChange={e => setDueLabel(e.target.value)}
              placeholder='e.g. 2d left'
            />
          </div>
        </div>

        <div className='grid gap-2'>
          <Label>Rating</Label>
          <Rating value={rating} onValueChange={setRating} precision={0.5} size={20} variant='yellow' />
        </div>
      </div>

      <DialogFooter className='flex-row items-center justify-between sm:justify-between'>
        <Button type='button' variant='destructive' onClick={handleDelete} aria-label='Delete'>
          <IconPlaceholder
            lucide='Trash2Icon'
            tabler='IconTrash'
            hugeicons='Delete02Icon'
            phosphor='TrashIcon'
            remixicon='RiDeleteBinLine'
          />
          <span className='max-sm:hidden'>Delete</span>
        </Button>
        <div className='flex gap-2'>
          <Button variant='outline' onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={companyName === noCompany}>
            Save changes
          </Button>
        </div>
      </DialogFooter>
    </DialogContent>
  )
}

export function PipelineFormDialog({ deal, open, onOpenChange, onSave, onDelete }: PipelineFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {deal && (
        <PipelineFormDialogContent
          key={deal.id}
          deal={deal}
          onOpenChange={onOpenChange}
          onSave={onSave}
          onDelete={onDelete}
        />
      )}
    </Dialog>
  )
}
