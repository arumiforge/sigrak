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
  renewalCompanies,
  renewalOwners,
  renewalStatusOptions,
  type Renewal,
  type RenewalCompany,
  type RenewalOwner,
  type RenewalStatus
} from '@/components/shadcn-studio/blocks/kanban-app-05/content/renewal-configs'

// Util Imports
import { cn } from '@/lib/utils'

const unassigned = 'unassigned'
const noCompany = 'none'

const companyItems = [
  { value: noCompany, label: 'No company' },
  ...renewalCompanies.map(company => ({ value: company.name, label: company.name }))
]

const ownerItems = [
  { value: unassigned, label: 'Unassigned' },
  ...renewalOwners.map(owner => ({ value: owner.name, label: owner.name }))
]

function RenewsDatePicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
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
            id='renewal-date'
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

interface RenewalFormDialogProps {
  renewal: Renewal | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (updates: Partial<Omit<Renewal, 'id'>>) => void
  onDelete: (renewalId: string) => void
}

function RenewalFormDialogContent({
  renewal,
  onOpenChange,
  onSave,
  onDelete
}: {
  renewal: Renewal
  onOpenChange: (open: boolean) => void
  onSave: (updates: Partial<Omit<Renewal, 'id'>>) => void
  onDelete: (renewalId: string) => void
}) {
  // States
  const [companyName, setCompanyName] = useState(renewal.companyName || noCompany)
  const [arr, setArr] = useState(renewal.arr ? String(renewal.arr) : '')
  const [renewsDate, setRenewsDate] = useState(renewal.renewsDate ?? '')
  const [health, setHealth] = useState(renewal.health != null ? String(renewal.health) : '')
  const [ownerName, setOwnerName] = useState(renewal.ownerName ?? unassigned)
  const [status, setStatus] = useState<string>(renewal.status)

  function handleDelete() {
    onDelete(renewal.id)
    onOpenChange(false)
  }

  function handleSave() {
    if (companyName === noCompany) return

    const company: RenewalCompany | undefined = renewalCompanies.find(item => item.name === companyName)
    const owner: RenewalOwner | undefined = renewalOwners.find(item => item.name === ownerName)

    onSave({
      companyName: company?.name ?? companyName,
      companyLogo: company?.logo,
      arr: arr ? Number(arr) : undefined,
      renewsDate: renewsDate || undefined,
      health: health ? Math.min(100, Math.max(0, Number(health))) : undefined,
      ownerName: owner?.name,
      ownerRole: owner?.role,
      ownerAvatar: owner?.avatar,
      status: status as RenewalStatus
    })
  }

  return (
    <DialogContent className='sm:max-w-md'>
      <DialogHeader>
        <DialogTitle>Renewal details</DialogTitle>
        <DialogDescription>Update the renewal record below.</DialogDescription>
      </DialogHeader>

      <div className='grid gap-4 py-2'>
        <div className='flex items-center gap-3'>
          <Avatar size='sm' className='rounded-sm bg-transparent *:rounded-sm after:border-0'>
            {companyName !== noCompany && (
              <AvatarImage
                src={renewalCompanies.find(item => item.name === companyName)?.logo}
                alt={companyName}
                className='object-contain'
              />
            )}
            <AvatarFallback className='bg-muted text-muted-foreground rounded-sm'>
              {companyName !== noCompany ? companyName.slice(0, 2) : '—'}
            </AvatarFallback>
          </Avatar>
          <div className='grid flex-1 gap-2'>
            <Label htmlFor='renewal-company'>Company</Label>
            <Select
              items={companyItems}
              value={companyName}
              onValueChange={value => setCompanyName(value ?? noCompany)}
            >
              <SelectTrigger id='renewal-company' className='w-full'>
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
        </div>

        <div className='grid grid-cols-2 gap-4'>
          <div className='grid gap-2'>
            <Label htmlFor='renewal-arr'>ARR</Label>
            <Input
              id='renewal-arr'
              type='number'
              min={0}
              value={arr}
              onChange={e => setArr(e.target.value)}
              placeholder='0'
            />
          </div>

          <div className='grid gap-2'>
            <Label htmlFor='renewal-date'>Renews on</Label>
            <RenewsDatePicker value={renewsDate} onChange={setRenewsDate} />
          </div>
        </div>

        <div className='grid grid-cols-2 gap-4'>
          <div className='grid gap-2'>
            <Label htmlFor='renewal-health'>Health (%)</Label>
            <Input
              id='renewal-health'
              type='number'
              min={0}
              max={100}
              value={health}
              onChange={e => setHealth(e.target.value)}
              placeholder='0'
            />
          </div>

          <div className='grid gap-2'>
            <Label htmlFor='renewal-status'>Status</Label>
            <Select
              items={renewalStatusOptions}
              value={status}
              onValueChange={value => setStatus(value ?? renewal.status)}
            >
              <SelectTrigger id='renewal-status' className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {renewalStatusOptions.map(item => (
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
          <Label htmlFor='renewal-owner'>Account owner</Label>
          <Select items={ownerItems} value={ownerName} onValueChange={value => setOwnerName(value ?? unassigned)}>
            <SelectTrigger id='renewal-owner' className='w-full'>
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

export function RenewalFormDialog({ renewal, open, onOpenChange, onSave, onDelete }: RenewalFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {renewal && (
        <RenewalFormDialogContent
          key={renewal.id}
          renewal={renewal}
          onOpenChange={onOpenChange}
          onSave={onSave}
          onDelete={onDelete}
        />
      )}
    </Dialog>
  )
}
