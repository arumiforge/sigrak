'use client'

import { useState, type ReactNode } from 'react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetClose, SheetContent, SheetFooter, SheetTitle } from '@/components/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { cn } from '@/lib/utils'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import type { Opportunity, OpportunityIcons } from '@/components/shadcn-studio/blocks/multi-view-01/multi-view-01'
import RecordPicker from '@/components/shadcn-studio/blocks/multi-view-01/content/record-picker'
import {
  COMPANY_DIRECTORY,
  PEOPLE_DIRECTORY,
  STAGE_META,
  STAGE_ORDER,
  TODAY,
  formatDate
} from '@/components/shadcn-studio/blocks/multi-view-01/content/opportunity-meta'

const OUTCOME_OPTIONS = [
  { value: 'open', label: 'Open', className: 'bg-blue-500/10 text-blue-600 dark:text-blue-400' },
  { value: 'won', label: 'Won', className: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' },
  { value: 'lost', label: 'Lost', className: 'bg-red-500/10 text-red-600 dark:text-red-400' }
]

const SOURCE_OPTIONS = [
  { value: 'inbound', label: 'Inbound' },
  { value: 'outbound', label: 'Outbound' },
  { value: 'referral', label: 'Referral' },
  { value: 'partner', label: 'Partner' }
]

const STAGE_OPTIONS = STAGE_ORDER.map(stage => ({ value: stage, label: STAGE_META[stage]?.label ?? stage }))

const PANEL_TABS = ['Home', 'Timeline', 'Tasks', 'Notes'] as const

const MAX_AMOUNT = 999_999_999_999

const clampAmount = (value: string) => Math.min(Math.max(Number(value) || 0, 0), MAX_AMOUNT)

const FieldRow = ({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) => (
  <div className='flex items-center justify-between gap-3 px-1 py-1'>
    <span className='text-muted-foreground flex shrink-0 items-center gap-1.5 text-xs'>
      {icon}
      {label}
    </span>
    <div className='min-w-0'>{children}</div>
  </div>
)

type OpportunityFormSheetProps = {
  opportunity: Opportunity | null
  open: boolean
  onOpenChange: (open: boolean) => void
  icons: OpportunityIcons
  onSave: (id: string, updates: Partial<Omit<Opportunity, 'id'>>) => void
  onDelete: (id: string) => void
}

const OpportunityFormSheetContent = ({
  opportunity,
  onOpenChange,
  icons,
  onSave,
  onDelete
}: {
  opportunity: Opportunity
  onOpenChange: (open: boolean) => void
  icons: OpportunityIcons
  onSave: (id: string, updates: Partial<Omit<Opportunity, 'id'>>) => void
  onDelete: (id: string) => void
}) => {
  const [name, setName] = useState(opportunity.name)
  const [amount, setAmount] = useState(opportunity.amount ? String(opportunity.amount) : '')
  const [stage, setStage] = useState(opportunity.stage)
  const [outcome, setOutcome] = useState(opportunity.outcome ?? 'open')
  const [probability, setProbability] = useState(opportunity.probability != null ? String(opportunity.probability) : '')
  const [source, setSource] = useState(opportunity.source ?? 'inbound')
  const [closeDate, setCloseDate] = useState(opportunity.closeDate ?? '')
  const [companyName, setCompanyName] = useState(opportunity.companyName)
  const [contactName, setContactName] = useState(opportunity.contactName)
  const [ownerName, setOwnerName] = useState(opportunity.ownerName)
  const [createdByName, setCreatedByName] = useState(opportunity.createdByName)

  const selectedCompanyId = COMPANY_DIRECTORY.find(company => company.name === companyName)?.id
  const selectedContactId = PEOPLE_DIRECTORY.find(person => person.name === contactName)?.id
  const selectedOwnerId = PEOPLE_DIRECTORY.find(person => person.name === ownerName)?.id
  const selectedCreatedById = PEOPLE_DIRECTORY.find(person => person.name === createdByName)?.id

  const commit = (updates: Partial<Omit<Opportunity, 'id'>> = {}) => {
    if (!name.trim()) return

    onSave(opportunity.id, {
      name: name.trim(),
      amount: clampAmount(amount),
      stage,
      outcome,
      probability: probability ? Number(probability) : undefined,
      source,
      closeDate: closeDate || undefined,
      companyName,
      companyLogo: COMPANY_DIRECTORY.find(company => company.name === companyName)?.logo,
      contactName,
      contactAvatar: PEOPLE_DIRECTORY.find(person => person.name === contactName)?.avatar,
      ownerName,
      ownerAvatar: PEOPLE_DIRECTORY.find(person => person.name === ownerName)?.avatar,
      createdByName,
      createdByAvatar:
        PEOPLE_DIRECTORY.find(person => person.name === createdByName)?.avatar ?? opportunity.createdByAvatar,
      createdAt: opportunity.createdAt ?? formatDate(TODAY.toISOString()),
      ...updates
    })
  }

  const handleClose = () => {
    commit()
    onOpenChange(false)
  }

  const selectCompany = (id: string | undefined) => {
    const company = COMPANY_DIRECTORY.find(item => item.id === id)

    setCompanyName(company?.name)
  }

  const selectContact = (id: string | undefined) => {
    const person = PEOPLE_DIRECTORY.find(item => item.id === id)

    setContactName(person?.name)
  }

  const selectOwner = (id: string | undefined) => {
    const person = PEOPLE_DIRECTORY.find(item => item.id === id)

    setOwnerName(person?.name)
  }

  const selectCreatedBy = (id: string | undefined) => {
    const person = PEOPLE_DIRECTORY.find(item => item.id === id)

    if (!person) return

    setCreatedByName(person.name)
  }

  return (
    <>
      <div className='flex h-12.5 shrink-0 items-center gap-2 border-b px-4'>
        <div className='min-w-0 flex-1'>
          <SheetTitle
            render={
              <Input
                value={name}
                onChange={event => setName(event.target.value)}
                placeholder='Untitled'
                className='h-7 border-transparent bg-transparent px-1 text-sm font-medium shadow-none focus-visible:ring-0'
              />
            }
          />
          <p className='text-muted-foreground truncate px-1 text-xs'>Created now</p>
        </div>

        <SheetClose render={<Button variant='ghost' size='icon-sm' />}>
          <IconPlaceholder
            lucide='XIcon'
            tabler='IconX'
            hugeicons='Cancel01Icon'
            phosphor='XIcon'
            remixicon='RiCloseLine'
          />
          <span className='sr-only'>Close</span>
        </SheetClose>
      </div>

      <Tabs defaultValue='Home' className='flex min-h-0 flex-1 flex-col gap-0'>
        <TabsList variant='line' className='w-full shrink-0 rounded-none border-b px-4'>
          {PANEL_TABS.map(tab => (
            <TabsTrigger key={tab} value={tab} className='px-2 text-xs'>
              {tab}
            </TabsTrigger>
          ))}
        </TabsList>

        <ScrollArea className='min-h-0 flex-1'>
          <div className='p-4'>
            <TabsContent value='Home' className='flex flex-col gap-4'>
              <div className='flex flex-col'>
                <h3 className='text-muted-foreground px-1 pb-1 text-xs font-semibold tracking-wide uppercase'>Deal</h3>

                <FieldRow icon={icons.columnAmount} label='Amount'>
                  <Input
                    type='number'
                    min={0}
                    max={MAX_AMOUNT}
                    value={amount}
                    onChange={event => setAmount(event.target.value)}
                    onBlur={() => setAmount(prev => (prev ? String(clampAmount(prev)) : ''))}
                    placeholder='Add an amount'
                    className='h-auto w-32 border-none bg-transparent px-0 text-right text-sm shadow-none focus-visible:ring-0'
                  />
                </FieldRow>

                <FieldRow icon={icons.target} label='Stage'>
                  <Select
                    items={STAGE_OPTIONS}
                    value={stage}
                    onValueChange={value => {
                      if (!value) return
                      setStage(value)
                    }}
                  >
                    <SelectTrigger
                      className={cn(
                        'h-6 gap-1 rounded-full border-none px-2.5 text-xs font-medium shadow-none [&>svg]:hidden',
                        STAGE_META[stage]?.className
                      )}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false} align='end'>
                      <SelectGroup>
                        {STAGE_OPTIONS.map(item => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </FieldRow>

                <FieldRow icon={icons.outcome} label='Outcome'>
                  <Select
                    items={OUTCOME_OPTIONS}
                    value={outcome}
                    onValueChange={value => {
                      if (!value) return
                      setOutcome(value)
                    }}
                  >
                    <SelectTrigger
                      className={cn(
                        'h-6 gap-1 rounded-full border-none px-2.5 text-xs font-medium shadow-none [&>svg]:hidden',
                        OUTCOME_OPTIONS.find(item => item.value === outcome)?.className
                      )}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false} align='end'>
                      <SelectGroup>
                        {OUTCOME_OPTIONS.map(item => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </FieldRow>

                <FieldRow icon={icons.probability} label='Probability'>
                  <Input
                    type='number'
                    min={0}
                    max={100}
                    value={probability}
                    onChange={event => setProbability(event.target.value)}
                    placeholder='0'
                    className='h-auto w-16 border-none bg-transparent px-0 text-right text-sm shadow-none focus-visible:ring-0'
                  />
                </FieldRow>

                <FieldRow icon={icons.source} label='Source'>
                  <Select
                    items={SOURCE_OPTIONS}
                    value={source}
                    onValueChange={value => {
                      if (!value) return
                      setSource(value)
                    }}
                  >
                    <SelectTrigger className='bg-muted h-6 gap-1 rounded-full border-none px-2.5 text-xs font-medium shadow-none'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false} align='end'>
                      <SelectGroup>
                        {SOURCE_OPTIONS.map(item => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </FieldRow>

                <FieldRow icon={icons.columnCloseDate} label='Close date'>
                  <Popover>
                    <PopoverTrigger
                      render={<Button variant='outline' size='sm' className='h-7 gap-1.5 px-2 text-xs font-normal' />}
                    >
                      {closeDate ? formatDate(closeDate) : 'Add a close date'}
                      {icons.chevronRight}
                    </PopoverTrigger>
                    <PopoverContent align='end' className='w-auto overflow-hidden p-0'>
                      <Calendar
                        mode='single'
                        selected={closeDate ? new Date(closeDate) : undefined}
                        onSelect={date => {
                          const next = date ? date.toISOString().slice(0, 10) : ''

                          setCloseDate(next)
                        }}
                      />
                    </PopoverContent>
                  </Popover>
                </FieldRow>
              </div>

              <div className='flex flex-col'>
                <h3 className='text-muted-foreground px-1 pb-1 text-xs font-semibold tracking-wide uppercase'>
                  Relations
                </h3>

                <FieldRow icon={icons.columnCompany} label='Company'>
                  <RecordPicker
                    options={COMPANY_DIRECTORY.map(company => ({
                      id: company.id,
                      label: company.name,
                      logo: company.logo
                    }))}
                    selectedId={selectedCompanyId}
                    onSelect={selectCompany}
                    searchPlaceholder='Search companies...'
                  >
                    <span className='flex min-w-0 cursor-pointer items-center gap-1.5 text-sm'>
                      {companyName ? (
                        <>
                          <img
                            src={COMPANY_DIRECTORY.find(company => company.id === selectedCompanyId)?.logo}
                            alt={companyName}
                            className='size-4 shrink-0 object-contain'
                          />
                          <span className='truncate'>{companyName}</span>
                        </>
                      ) : (
                        <span className='text-muted-foreground'>No company</span>
                      )}
                    </span>
                  </RecordPicker>
                </FieldRow>

                <FieldRow icon={icons.columnContact} label='Point of Contact'>
                  <RecordPicker
                    options={PEOPLE_DIRECTORY.map(person => ({
                      id: person.id,
                      label: person.name,
                      avatar: person.avatar
                    }))}
                    selectedId={selectedContactId}
                    onSelect={selectContact}
                    searchPlaceholder='Search people...'
                  >
                    <span className='flex min-w-0 cursor-pointer items-center gap-1.5 text-sm'>
                      {contactName ? (
                        <>
                          <Avatar className='size-4'>
                            <AvatarImage
                              src={PEOPLE_DIRECTORY.find(person => person.id === selectedContactId)?.avatar}
                              alt={contactName}
                            />
                            <AvatarFallback className='text-[8px]'>{contactName.slice(0, 2)}</AvatarFallback>
                          </Avatar>
                          <span className='truncate'>{contactName}</span>
                        </>
                      ) : (
                        <span className='text-muted-foreground'>Point of Contact</span>
                      )}
                    </span>
                  </RecordPicker>
                </FieldRow>

                <FieldRow icon={icons.columnCreatedBy} label='Owner'>
                  <RecordPicker
                    options={PEOPLE_DIRECTORY.map(person => ({
                      id: person.id,
                      label: person.name,
                      avatar: person.avatar
                    }))}
                    selectedId={selectedOwnerId}
                    onSelect={selectOwner}
                    searchPlaceholder='Search members...'
                  >
                    <span className='flex min-w-0 cursor-pointer items-center gap-1.5 text-sm'>
                      {ownerName ? (
                        <>
                          <Avatar className='size-4'>
                            <AvatarImage
                              src={PEOPLE_DIRECTORY.find(person => person.id === selectedOwnerId)?.avatar}
                              alt={ownerName}
                            />
                            <AvatarFallback className='text-[8px]'>{ownerName.slice(0, 2)}</AvatarFallback>
                          </Avatar>
                          <span className='truncate'>{ownerName}</span>
                        </>
                      ) : (
                        <span className='text-muted-foreground'>Unassigned</span>
                      )}
                    </span>
                  </RecordPicker>
                </FieldRow>
              </div>

              <div className='flex flex-col'>
                <h3 className='text-muted-foreground px-1 pb-1 text-xs font-semibold tracking-wide uppercase'>
                  System
                </h3>

                <FieldRow icon={icons.columnCloseDate} label='Creation date'>
                  <span className='text-sm'>{formatDate(TODAY.toISOString())}</span>
                </FieldRow>

                <FieldRow icon={icons.columnCreatedBy} label='Created by'>
                  <RecordPicker
                    options={PEOPLE_DIRECTORY.map(person => ({
                      id: person.id,
                      label: person.name,
                      avatar: person.avatar
                    }))}
                    selectedId={selectedCreatedById}
                    onSelect={selectCreatedBy}
                    searchPlaceholder='Search members...'
                  >
                    <span className='flex min-w-0 cursor-pointer items-center gap-1.5 text-sm'>
                      <Avatar className='size-4'>
                        <AvatarImage
                          src={PEOPLE_DIRECTORY.find(person => person.id === selectedCreatedById)?.avatar}
                          alt={createdByName}
                        />
                        <AvatarFallback className='text-[8px]'>{createdByName.slice(0, 2)}</AvatarFallback>
                      </Avatar>
                      <span className='truncate'>{createdByName}</span>
                    </span>
                  </RecordPicker>
                </FieldRow>
              </div>

              <Separator />

              <div className='flex flex-col gap-2'>
                <div className='flex items-center justify-between'>
                  <span className='text-sm font-medium'>Point of Contact {contactName ? 1 : 0}</span>
                  <RecordPicker
                    options={PEOPLE_DIRECTORY.map(person => ({
                      id: person.id,
                      label: person.name,
                      avatar: person.avatar
                    }))}
                    selectedId={selectedContactId}
                    onSelect={selectContact}
                    searchPlaceholder='Search people...'
                    render={<Button variant='ghost' size='icon-sm' aria-label='Change point of contact' />}
                  >
                    {icons.edit}
                  </RecordPicker>
                </div>
                {contactName ? (
                  <span className='text-muted-foreground flex items-center gap-1.5 text-sm'>
                    <Avatar className='size-4'>
                      <AvatarImage
                        src={PEOPLE_DIRECTORY.find(person => person.id === selectedContactId)?.avatar}
                        alt={contactName}
                      />
                      <AvatarFallback className='text-[8px]'>{contactName.slice(0, 2)}</AvatarFallback>
                    </Avatar>
                    {contactName}
                  </span>
                ) : (
                  <p className='text-muted-foreground text-sm'>No point of contact yet.</p>
                )}
              </div>

              <Separator />

              <div className='flex flex-col gap-2'>
                <div className='flex items-center justify-between'>
                  <span className='text-sm font-medium'>Company {companyName ? 1 : 0}</span>
                  <RecordPicker
                    options={COMPANY_DIRECTORY.map(company => ({
                      id: company.id,
                      label: company.name,
                      logo: company.logo
                    }))}
                    selectedId={selectedCompanyId}
                    onSelect={selectCompany}
                    searchPlaceholder='Search companies...'
                    render={<Button variant='ghost' size='icon-sm' aria-label='Change company' />}
                  >
                    {icons.edit}
                  </RecordPicker>
                </div>
                {companyName ? (
                  <span className='text-muted-foreground flex items-center gap-1.5 text-sm'>
                    <img
                      src={COMPANY_DIRECTORY.find(company => company.id === selectedCompanyId)?.logo}
                      alt={companyName}
                      className='size-4 shrink-0 object-contain'
                    />
                    {companyName}
                  </span>
                ) : (
                  <p className='text-muted-foreground text-sm'>Not linked to a company yet.</p>
                )}
              </div>
            </TabsContent>

            <TabsContent value='Timeline'>
              <p className='text-muted-foreground text-sm'>No activity yet.</p>
            </TabsContent>
            <TabsContent value='Tasks'>
              <p className='text-muted-foreground text-sm'>No tasks yet.</p>
            </TabsContent>
            <TabsContent value='Notes'>
              <p className='text-muted-foreground text-sm'>No notes yet.</p>
            </TabsContent>
          </div>
        </ScrollArea>
      </Tabs>

      <SheetFooter className='flex-row items-center justify-between border-t'>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant='outline' size='sm' />}>Options</DropdownMenuTrigger>
          <DropdownMenuContent align='start' className='w-56'>
            <DropdownMenuItem variant='destructive' onClick={() => onDelete(opportunity.id)}>
              {icons.delete}
              Delete opportunity
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button size='sm' onClick={handleClose} disabled={!name.trim()}>
          Add
        </Button>
      </SheetFooter>
    </>
  )
}

const OpportunityFormSheet = ({
  opportunity,
  open,
  onOpenChange,
  icons,
  onSave,
  onDelete
}: OpportunityFormSheetProps) => (
  <Sheet open={open} onOpenChange={onOpenChange}>
    <SheetContent className='flex flex-col gap-0 p-0 sm:max-w-md' showCloseButton={false}>
      {opportunity && (
        <OpportunityFormSheetContent
          key={opportunity.id}
          opportunity={opportunity}
          onOpenChange={onOpenChange}
          icons={icons}
          onSave={onSave}
          onDelete={onDelete}
        />
      )}
    </SheetContent>
  </Sheet>
)

export default OpportunityFormSheet
