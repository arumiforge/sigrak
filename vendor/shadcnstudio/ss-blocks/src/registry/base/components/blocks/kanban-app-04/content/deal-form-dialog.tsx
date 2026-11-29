'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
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
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  dealCompanies,
  dealContacts,
  dealOutcomeOptions,
  dealOwners,
  dealSourceOptions,
  type Deal,
  type DealCompany,
  type DealOutcome,
  type DealPerson,
  type DealSource
} from '@/components/shadcn-studio/blocks/kanban-app-04/content/deal-configs'

// Util Imports
import { cn } from '@/lib/utils'

const unassigned = 'unassigned'
const noCompany = 'none'

function CloseDatePicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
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
            id='deal-close-date'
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

const ownerItems = [
  { value: unassigned, label: 'Unassigned' },
  ...dealOwners.map(owner => ({ value: owner.name, label: owner.name }))
]

const contactItems = [
  { value: unassigned, label: 'No point of contact' },
  ...dealContacts.map(contact => ({ value: contact.name, label: contact.name }))
]

const companyItems = [
  { value: noCompany, label: 'No company' },
  ...dealCompanies.map(company => ({ value: company.name, label: company.name }))
]

interface DealFormDialogProps {
  deal: Deal | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (updates: Partial<Omit<Deal, 'id'>>) => void
}

function DealFormDialogContent({
  deal,
  onOpenChange,
  onSave
}: {
  deal: Deal
  onOpenChange: (open: boolean) => void
  onSave: (updates: Partial<Omit<Deal, 'id'>>) => void
}) {
  // States
  const [name, setName] = useState(deal.name)
  const [amount, setAmount] = useState(deal.amount ? String(deal.amount) : '')
  const [closeDate, setCloseDate] = useState(deal.closeDate ?? '')
  const [companyName, setCompanyName] = useState(deal.companyName ?? noCompany)
  const [contactName, setContactName] = useState(deal.contactName ?? unassigned)
  const [ownerName, setOwnerName] = useState(deal.ownerName ?? unassigned)
  const [source, setSource] = useState<string>(deal.source ?? dealSourceOptions[0].value)
  const [outcome, setOutcome] = useState<string>(deal.outcome ?? dealOutcomeOptions[0].value)

  function handleSave() {
    if (!name.trim()) return

    const owner: DealPerson | undefined = dealOwners.find(item => item.name === ownerName)
    const contact: DealPerson | undefined = dealContacts.find(item => item.name === contactName)
    const company: DealCompany | undefined = dealCompanies.find(item => item.name === companyName)

    onSave({
      name: name.trim(),
      amount: amount ? Number(amount) : undefined,
      closeDate: closeDate || undefined,
      companyName: company?.name,
      companyLogo: company?.logo,
      contactName: contact?.name,
      contactAvatar: contact?.avatar,
      ownerName: owner?.name,
      ownerAvatar: owner?.avatar,
      source: source as DealSource,
      outcome: outcome as DealOutcome
    })
  }

  return (
    <DialogContent className='sm:max-w-md'>
      <DialogHeader>
        <DialogTitle>Deal details</DialogTitle>
        <DialogDescription>Update the deal record below.</DialogDescription>
      </DialogHeader>

      <div className='grid gap-4 py-2'>
        <div className='grid gap-2'>
          <Label htmlFor='deal-name'>Name</Label>
          <Input id='deal-name' value={name} onChange={e => setName(e.target.value)} placeholder='Deal name' />
        </div>

        <div className='grid grid-cols-2 gap-4'>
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
            <Label htmlFor='deal-close-date'>Close date</Label>
            <CloseDatePicker value={closeDate} onChange={setCloseDate} />
          </div>
        </div>

        <div className='grid grid-cols-2 gap-4'>
          <div className='grid gap-2'>
            <Label htmlFor='deal-source'>Source</Label>
            <Select
              items={dealSourceOptions}
              value={source}
              onValueChange={value => setSource(value ?? dealSourceOptions[0].value)}
            >
              <SelectTrigger id='deal-source' className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {dealSourceOptions.map(item => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className='grid gap-2'>
            <Label htmlFor='deal-outcome'>Outcome</Label>
            <Select
              items={dealOutcomeOptions}
              value={outcome}
              onValueChange={value => setOutcome(value ?? dealOutcomeOptions[0].value)}
            >
              <SelectTrigger id='deal-outcome' className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {dealOutcomeOptions.map(item => (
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
          <Label htmlFor='deal-company'>Company</Label>
          <Select items={companyItems} value={companyName} onValueChange={value => setCompanyName(value ?? noCompany)}>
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

        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
          <div className='grid gap-2'>
            <Label htmlFor='deal-contact'>Point of contact</Label>
            <Select
              items={contactItems}
              value={contactName}
              onValueChange={value => setContactName(value ?? unassigned)}
            >
              <SelectTrigger id='deal-contact' className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {contactItems.map(item => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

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
        </div>

        <div className='flex items-center gap-3 border-t pt-3'>
          <Avatar size='sm'>
            {contactName !== unassigned && (
              <AvatarImage src={dealContacts.find(item => item.name === contactName)?.avatar} alt={contactName} />
            )}
            <AvatarFallback className='text-xs'>
              {contactName !== unassigned ? contactName.slice(0, 2) : '—'}
            </AvatarFallback>
          </Avatar>
          <span className='text-muted-foreground truncate text-sm'>
            {companyName !== noCompany ? companyName : 'No company linked yet'}
          </span>
        </div>
      </div>

      <DialogFooter>
        <Button variant='outline' onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button onClick={handleSave} disabled={!name.trim()}>
          Save changes
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}

export function DealFormDialog({ deal, open, onOpenChange, onSave }: DealFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {deal && <DealFormDialogContent key={deal.id} deal={deal} onOpenChange={onOpenChange} onSave={onSave} />}
    </Dialog>
  )
}
