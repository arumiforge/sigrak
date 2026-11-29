'use client'

import { useState } from 'react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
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
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

import {
  COMPANY_INDUSTRY_OPTIONS,
  COMPANY_OWNERS,
  type Company,
  type CompanyIndustry,
  type CompanyOwner
} from '@/components/shadcn-studio/blocks/kanban-app-02/content/company-configs'

const UNASSIGNED = 'unassigned'
const NO_INDUSTRY = 'none'

const INDUSTRY_ITEMS = [{ value: NO_INDUSTRY, label: 'No industry' }, ...COMPANY_INDUSTRY_OPTIONS]

const OWNER_ITEMS = [
  { value: UNASSIGNED, label: 'Unassigned' },
  ...COMPANY_OWNERS.map(owner => ({ value: owner.name, label: owner.name }))
]

function getInitials(name: string) {
  return name
    .split(' ')
    .map(part => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

interface CompanyFormDialogProps {
  company: Company | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (updates: Partial<Omit<Company, 'id'>>) => void
}

function CompanyFormDialogContent({
  company,
  onOpenChange,
  onSave
}: {
  company: Company
  onOpenChange: (open: boolean) => void
  onSave: (updates: Partial<Omit<Company, 'id'>>) => void
}) {
  const [name, setName] = useState(company.name)
  const [domainName, setDomainName] = useState(company.domainName ?? '')
  const [industry, setIndustry] = useState<string>(company.industry ?? NO_INDUSTRY)
  const [employees, setEmployees] = useState(company.employees ? String(company.employees) : '')
  const [city, setCity] = useState(company.city ?? '')
  const [country, setCountry] = useState(company.country ?? '')
  const [arr, setArr] = useState(company.arr ? String(company.arr) : '')
  const [ownerName, setOwnerName] = useState(company.owner?.name ?? UNASSIGNED)

  function handleSave() {
    if (!name.trim()) return

    const owner: CompanyOwner | undefined = COMPANY_OWNERS.find(item => item.name === ownerName)

    onSave({
      name: name.trim(),
      domainName: domainName.trim() || undefined,
      industry: industry === NO_INDUSTRY ? undefined : (industry as CompanyIndustry),
      employees: employees ? Number(employees) : undefined,
      city: city.trim() || undefined,
      country: country.trim() || undefined,
      arr: arr ? Number(arr) : undefined,
      owner
    })
  }

  return (
    <DialogContent className='sm:max-w-md'>
      <DialogHeader>
        <DialogTitle>Company details</DialogTitle>
        <DialogDescription>Update the company record below.</DialogDescription>
      </DialogHeader>

      <div className='grid gap-4 py-2'>
        <div className='flex items-center gap-3'>
          <Avatar size='sm' className='rounded-sm bg-transparent *:rounded-sm'>
            {company.logo && (
              <AvatarImage src={company.logo} alt={company.name} className='bg-background object-contain' />
            )}
            <AvatarFallback className='bg-muted text-muted-foreground rounded-sm'>
              {getInitials(name || company.name)}
            </AvatarFallback>
          </Avatar>
          <div className='grid flex-1 gap-2'>
            <Label htmlFor='company-name'>Name</Label>
            <Input id='company-name' value={name} onChange={e => setName(e.target.value)} placeholder='Company name' />
          </div>
        </div>

        <div className='grid gap-2'>
          <Label htmlFor='company-domain'>Domain</Label>
          <Input
            id='company-domain'
            value={domainName}
            onChange={e => setDomainName(e.target.value)}
            placeholder='example.com'
          />
        </div>

        <div className='grid grid-cols-2 gap-4'>
          <div className='grid gap-2'>
            <Label htmlFor='company-industry'>Industry</Label>
            <Select items={INDUSTRY_ITEMS} value={industry} onValueChange={value => setIndustry(value ?? NO_INDUSTRY)}>
              <SelectTrigger id='company-industry' className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {INDUSTRY_ITEMS.map(item => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className='grid gap-2'>
            <Label htmlFor='company-employees'>Employees</Label>
            <Input
              id='company-employees'
              type='number'
              min={0}
              value={employees}
              onChange={e => setEmployees(e.target.value)}
              placeholder='0'
            />
          </div>
        </div>

        <div className='grid grid-cols-2 gap-4'>
          <div className='grid gap-2'>
            <Label htmlFor='company-city'>City</Label>
            <Input id='company-city' value={city} onChange={e => setCity(e.target.value)} placeholder='City' />
          </div>

          <div className='grid gap-2'>
            <Label htmlFor='company-country'>Country</Label>
            <Input
              id='company-country'
              value={country}
              onChange={e => setCountry(e.target.value)}
              placeholder='Country'
            />
          </div>
        </div>

        <div className='grid grid-cols-2 gap-4'>
          <div className='grid gap-2'>
            <Label htmlFor='company-arr'>Annual revenue</Label>
            <Input
              id='company-arr'
              type='number'
              min={0}
              value={arr}
              onChange={e => setArr(e.target.value)}
              placeholder='0'
            />
          </div>

          <div className='grid gap-2'>
            <Label htmlFor='company-owner'>Account owner</Label>
            <Select items={OWNER_ITEMS} value={ownerName} onValueChange={value => setOwnerName(value ?? UNASSIGNED)}>
              <SelectTrigger id='company-owner' className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {OWNER_ITEMS.map(item => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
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

export function CompanyFormDialog({ company, open, onOpenChange, onSave }: CompanyFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {company && (
        <CompanyFormDialogContent key={company.id} company={company} onOpenChange={onOpenChange} onSave={onSave} />
      )}
    </Dialog>
  )
}
