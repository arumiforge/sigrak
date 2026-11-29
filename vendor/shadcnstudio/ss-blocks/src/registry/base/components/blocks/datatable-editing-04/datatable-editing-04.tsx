'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, MouseEvent, ReactNode } from 'react'

import type { ColumnDef, PaginationState, Row, RowSelectionState } from '@tanstack/react-table'
import { flexRender, getCoreRowModel, getPaginationRowModel, useReactTable } from '@tanstack/react-table'

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent
} from '@dnd-kit/core'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { toast } from 'sonner'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Timeline,
  TimelineContent,
  TimelineDot,
  TimelineHeading,
  TimelineItem,
  TimelineLine
} from '@/components/ui/timeline'

import { usePagination } from '@/hooks/use-pagination'

import { cn } from '@/lib/utils'

export type CompanyId =
  | 'airbnb'
  | 'spotify'
  | 'figma'
  | 'notion'
  | 'google'
  | 'meta'
  | 'microsoft'
  | 'apple'
  | 'github'
  | 'dropbox'
  | 'shopify'
  | 'slack'
  | 'netflix'

export type OwnerId = 'riley' | 'alex' | 'jamie' | 'sam'
export type ContactRole = 'primary' | 'secondary' | 'billing' | 'technical'

export type Person = {
  id: string
  name: string
  avatar: string
  email: string
  jobTitle: string
  company: CompanyId
  phone: string
  linkedin: string
  x: string
  city: string
  country: string
  owner: OwnerId
  mainContact: ContactRole
  createdAt: string
  updatedAt: string
  updatedBy: OwnerId
}

const brandLogo = (file: string) => `https://cdn.shadcnstudio.com/ss-assets/brand-logo/${file}`

const COMPANIES: Record<CompanyId, { label: string; logo: string; darkLogo?: string }> = {
  airbnb: { label: 'Airbnb', logo: brandLogo('airbnb-icon-circle.png') },
  spotify: { label: 'Spotify', logo: brandLogo('spotify-icon.png') },
  figma: { label: 'Figma', logo: brandLogo('figma-icon.png') },
  notion: { label: 'Notion', logo: brandLogo('notion-icon.png'), darkLogo: brandLogo('notion-white.png') },
  google: { label: 'Google', logo: brandLogo('google-icon.png') },
  meta: { label: 'Meta', logo: brandLogo('meta-icon.png') },
  microsoft: { label: 'Microsoft', logo: brandLogo('microsoft-icon.png') },
  apple: { label: 'Apple', logo: brandLogo('apple-icon.png'), darkLogo: brandLogo('apple-white.png') },
  github: { label: 'GitHub', logo: brandLogo('github-icon.png'), darkLogo: brandLogo('github-white.png') },
  dropbox: { label: 'Dropbox', logo: brandLogo('dropbox-icon-circle.png') },
  shopify: { label: 'Shopify', logo: brandLogo('shopify-icon.png') },
  slack: { label: 'Slack', logo: brandLogo('slack-icon.png') },
  netflix: { label: 'Netflix', logo: brandLogo('netflix-icon-circle.png') }
}

const avatarUrl = (id: number) => `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${id}.png`

const OWNERS: Record<OwnerId, { label: string; avatar: string }> = {
  riley: { label: 'Riley Patel', avatar: avatarUrl(90) },
  alex: { label: 'Alex Morgan', avatar: avatarUrl(91) },
  jamie: { label: 'Jamie Chen', avatar: avatarUrl(92) },
  sam: { label: 'Sam Rivera', avatar: avatarUrl(93) }
}

const CONTACT_ROLES: Record<ContactRole, string> = {
  primary: 'Primary',
  secondary: 'Secondary',
  billing: 'Billing',
  technical: 'Technical'
}

const PAGE_SIZE_ITEMS = [
  { label: '10', value: '10' },
  { label: '15', value: '15' },
  { label: '25', value: '25' }
]

const SAVED_FLASH_MS = 1200
const CURRENT_USER: OwnerId = 'jamie'

const iconClassName = 'text-muted-foreground size-4 shrink-0'

const UserGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='UserIcon'
    tabler='IconUser'
    hugeicons='User02Icon'
    phosphor='UserIcon'
    remixicon='RiUserLine'
    className={cn(iconClassName, className)}
    aria-hidden='true'
  />
)

const MailGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='MailIcon'
    tabler='IconMail'
    hugeicons='MailIcon'
    phosphor='EnvelopeIcon'
    remixicon='RiMailLine'
    className={cn(iconClassName, className)}
    aria-hidden='true'
  />
)

const BriefcaseGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='BriefcaseIcon'
    tabler='IconBriefcase2'
    hugeicons='Briefcase09Icon'
    phosphor='SuitcaseIcon'
    remixicon='RiBriefcase3Line'
    className={cn(iconClassName, className)}
    aria-hidden='true'
  />
)

const BuildingGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='Building2Icon'
    tabler='IconBuilding'
    hugeicons='Building02Icon'
    phosphor='BuildingIcon'
    remixicon='RiBuilding2Line'
    className={cn(iconClassName, className)}
    aria-hidden='true'
  />
)

const PhoneGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='PhoneIcon'
    tabler='IconPhone'
    hugeicons='Call02Icon'
    phosphor='PhoneIcon'
    remixicon='RiPhoneLine'
    className={cn(iconClassName, className)}
    aria-hidden='true'
  />
)

const LinkGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='LinkIcon'
    tabler='IconLink'
    hugeicons='Link01Icon'
    phosphor='LinkIcon'
    remixicon='RiLinksLine'
    className={cn(iconClassName, className)}
    aria-hidden='true'
  />
)

const MapPinGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='MapPinIcon'
    tabler='IconMapPin'
    hugeicons='Location01Icon'
    phosphor='MapPinIcon'
    remixicon='RiMapPinLine'
    className={cn(iconClassName, className)}
    aria-hidden='true'
  />
)

const StarGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='StarIcon'
    tabler='IconStar'
    hugeicons='StarIcon'
    phosphor='StarIcon'
    remixicon='RiStarFill'
    className={cn(iconClassName, className)}
    aria-hidden='true'
  />
)

const AtSignGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='AtSignIcon'
    tabler='IconAt'
    hugeicons='AtIcon'
    phosphor='AtIcon'
    remixicon='RiAtLine'
    className={cn(iconClassName, className)}
    aria-hidden='true'
  />
)

const CalendarGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='CalendarIcon'
    tabler='IconCalendar'
    hugeicons='Calendar04Icon'
    phosphor='CalendarBlankIcon'
    remixicon='RiCalendarLine'
    className={cn(iconClassName, className)}
    aria-hidden='true'
  />
)

const PencilGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='PencilIcon'
    tabler='IconPencil'
    hugeicons='Edit03Icon'
    phosphor='PencilIcon'
    remixicon='RiPencilLine'
    className={cn(iconClassName, className)}
    aria-hidden='true'
  />
)

const ChevronDownGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='ChevronDownIcon'
    tabler='IconChevronDown'
    hugeicons='ArrowDown01Icon'
    phosphor='CaretDownIcon'
    remixicon='RiArrowDownSLine'
    className={cn(iconClassName, className)}
    aria-hidden='true'
  />
)

const XGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='XIcon'
    tabler='IconX'
    hugeicons='Cancel01Icon'
    phosphor='XIcon'
    remixicon='RiCloseLine'
    className={cn(iconClassName, className)}
    aria-hidden='true'
  />
)

const PlusGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='PlusIcon'
    tabler='IconPlus'
    hugeicons='PlusSignIcon'
    phosphor='PlusIcon'
    remixicon='RiAddLine'
    className={cn(iconClassName, className)}
    aria-hidden='true'
  />
)

const SearchGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='SearchIcon'
    tabler='IconSearch'
    hugeicons='SearchIcon'
    phosphor='MagnifyingGlassIcon'
    remixicon='RiSearchLine'
    className={cn(iconClassName, className)}
    aria-hidden='true'
  />
)

const DownloadGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='DownloadIcon'
    tabler='IconDownload'
    hugeicons='Download01Icon'
    phosphor='DownloadSimpleIcon'
    remixicon='RiDownload2Line'
    className={cn(iconClassName, className)}
    aria-hidden='true'
  />
)

const TrashGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='Trash2Icon'
    tabler='IconTrash'
    hugeicons='Delete02Icon'
    phosphor='TrashIcon'
    remixicon='RiDeleteBinLine'
    className={cn(iconClassName, className)}
    aria-hidden='true'
  />
)

const ExternalLinkGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='ExternalLinkIcon'
    tabler='IconExternalLink'
    hugeicons='LinkSquare02Icon'
    phosphor='ArrowSquareOutIcon'
    remixicon='RiExternalLinkLine'
    className={cn(iconClassName, className)}
    aria-hidden='true'
  />
)

const GripGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='GripVerticalIcon'
    tabler='IconGripVertical'
    hugeicons='DragDropVerticalIcon'
    phosphor='DotsSixVerticalIcon'
    remixicon='RiDraggable'
    className={cn(iconClassName, className)}
    aria-hidden='true'
  />
)

const ArrowsSortGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='ArrowUpDownIcon'
    tabler='IconArrowsSort'
    hugeicons='ArrowUpDownIcon'
    phosphor='ArrowsDownUpIcon'
    remixicon='RiArrowUpDownLine'
    className={cn(iconClassName, className)}
    aria-hidden='true'
  />
)

const TriggerIcon = () => (
  <IconPlaceholder
    lucide='ChevronsUpDownIcon'
    tabler='IconSelector'
    hugeicons='UnfoldMoreIcon'
    phosphor='CaretUpDownIcon'
    remixicon='RiExpandUpDownLine'
    className='size-4 shrink-0 opacity-60'
    aria-hidden='true'
  />
)

const hideDefaultTriggerIcon = '[&>svg:last-child]:hidden'

const ghostSelectTriggerClassName =
  'hover:bg-muted data-popup-open:bg-muted h-8 gap-2 border-transparent bg-transparent px-2 shadow-none dark:bg-transparent'

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })

const validateName = (raw: string) => (raw.trim() ? undefined : 'Name is required')

const validateEmail = (raw: string) => {
  if (!raw.trim()) return 'Email is required'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim())) return 'Enter a valid email'

  return undefined
}

const validatePhone = (raw: string) =>
  !raw.trim() || /^\+?[\d\s().-]{7,20}$/.test(raw.trim()) ? undefined : 'Enter a valid phone number'

const validateHandle = (raw: string) => (/\s/.test(raw.trim()) ? 'Handle cannot contain spaces' : undefined)

const optional = () => undefined

type EditableCellProps = {
  value: string
  label: string
  validate: (raw: string) => string | undefined
  onCommit: (value: string) => void
  className?: string
  placeholder?: string
  leading?: ReactNode
}

const EditableCell = ({
  value,
  label,
  validate,
  onCommit,
  className,
  placeholder = '-',
  leading
}: EditableCellProps) => {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const [error, setError] = useState<string>()
  const [isSaved, setIsSaved] = useState(false)

  const triggerRef = useRef<HTMLButtonElement>(null)
  const isDoneRef = useRef(false)
  const shouldRestoreFocusRef = useRef(false)

  useEffect(() => {
    if (!isEditing && shouldRestoreFocusRef.current) {
      shouldRestoreFocusRef.current = false
      triggerRef.current?.focus()
    }
  }, [isEditing])

  useEffect(() => {
    if (!isSaved) return

    const timeout = setTimeout(() => setIsSaved(false), SAVED_FLASH_MS)

    return () => clearTimeout(timeout)
  }, [isSaved])

  const startEditing = () => {
    isDoneRef.current = false
    setDraft(value)
    setError(undefined)
    setIsEditing(true)
  }

  const cancel = (restoreFocus: boolean) => {
    isDoneRef.current = true
    shouldRestoreFocusRef.current = restoreFocus
    setError(undefined)
    setIsEditing(false)
  }

  const commit = (restoreFocus: boolean) => {
    const message = validate(draft)

    if (message) {
      if (restoreFocus) {
        setError(message)
      } else {
        cancel(false)
      }

      return
    }

    isDoneRef.current = true
    shouldRestoreFocusRef.current = restoreFocus
    setIsEditing(false)

    if (draft.trim() !== value) {
      onCommit(draft.trim())
      setIsSaved(true)
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      commit(true)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      cancel(true)
    }
  }

  if (isEditing) {
    return (
      <div className='relative'>
        <Input
          autoFocus
          value={draft}
          onChange={event => {
            setDraft(event.target.value)
            if (error) setError(undefined)
          }}
          onFocus={event => event.currentTarget.select()}
          onKeyDown={handleKeyDown}
          onBlur={() => !isDoneRef.current && commit(false)}
          aria-label={label}
          aria-invalid={Boolean(error)}
          className='bg-background border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 h-8 rounded-md border px-2 text-sm shadow-xs focus-visible:ring-[3px] aria-invalid:ring-[3px]'
        />
        {error && (
          <p role='alert' className='text-destructive mt-1 text-xs'>
            {error}
          </p>
        )}
      </div>
    )
  }

  return (
    <button
      ref={triggerRef}
      type='button'
      data-row-ignore
      onClick={startEditing}
      aria-label={`Edit ${label}: ${value || 'empty'}`}
      className={cn(
        'hover:bg-muted focus-visible:ring-ring/50 focus-visible:border-ring flex h-8 w-fit max-w-full cursor-text items-center gap-2 rounded-md border border-transparent px-2 text-left text-sm transition-colors outline-none focus-visible:ring-[3px]',
        isSaved && 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
        !value && 'text-muted-foreground',
        className
      )}
    >
      {value && leading}
      <span className='truncate'>{value || placeholder}</span>
    </button>
  )
}

type EnumSelectProps<T extends string> = {
  value: T
  label: string
  options: T[]
  renderOption: (option: T) => ReactNode
  onChange: (value: T) => void
  className?: string
  triggerClassName?: string
}

const EnumSelect = <T extends string>({
  value,
  label,
  options,
  renderOption,
  onChange,
  className,
  triggerClassName
}: EnumSelectProps<T>) => (
  <Select value={value} onValueChange={(next: string | null) => next && onChange(next as T)}>
    <SelectTrigger
      className={cn(ghostSelectTriggerClassName, hideDefaultTriggerIcon, triggerClassName, className)}
      aria-label={label}
    >
      <SelectValue>{renderOption(value)}</SelectValue>
      <TriggerIcon />
    </SelectTrigger>
    <SelectContent align='start' alignItemWithTrigger={false}>
      <SelectGroup>
        {options.map(option => (
          <SelectItem key={option} value={option}>
            {renderOption(option)}
          </SelectItem>
        ))}
      </SelectGroup>
    </SelectContent>
  </Select>
)

const CompanyLogo = ({ id }: { id: CompanyId }) => {
  const { label, logo, darkLogo } = COMPANIES[id]

  return (
    <>
      <Avatar className={cn('size-5 rounded-sm after:rounded-sm after:border-0', darkLogo && 'dark:hidden')}>
        <AvatarImage src={logo} alt='' className='rounded-sm' />
        <AvatarFallback className='rounded-sm text-sm'>{label[0]}</AvatarFallback>
      </Avatar>
      {darkLogo && (
        <Avatar className='hidden size-5 rounded-sm after:rounded-sm after:border-0 dark:block'>
          <AvatarImage src={darkLogo} alt='' className='rounded-sm' />
          <AvatarFallback className='rounded-sm text-sm'>{label[0]}</AvatarFallback>
        </Avatar>
      )}
    </>
  )
}

const renderCompany = (id: CompanyId) => (
  <span className='flex items-center gap-2'>
    <CompanyLogo id={id} />
    {COMPANIES[id].label}
  </span>
)

const renderOwner = (id: OwnerId) => (
  <span className='flex items-center gap-2'>
    <Avatar className='size-5 after:border-0'>
      <AvatarImage src={OWNERS[id].avatar} alt='' />
      <AvatarFallback className='text-sm'>{OWNERS[id].label[0]}</AvatarFallback>
    </Avatar>
    {OWNERS[id].label}
  </span>
)

const COMPANY_IDS = Object.keys(COMPANIES) as CompanyId[]
const OWNER_IDS = Object.keys(OWNERS) as OwnerId[]
const CONTACT_ROLE_IDS = Object.keys(CONTACT_ROLES) as ContactRole[]

type FilterSelectProps<T extends string> = {
  label: string
  allLabel: string
  value: T | 'all'
  options: T[]
  renderOption: (option: T) => ReactNode
  onChange: (value: T | 'all') => void
}

const FilterSelect = <T extends string>({
  label,
  allLabel,
  value,
  options,
  renderOption,
  onChange
}: FilterSelectProps<T>) => (
  <Select value={value} onValueChange={(next: string | null) => next && onChange(next as T | 'all')}>
    <SelectTrigger className={cn('w-full sm:w-44', hideDefaultTriggerIcon)} aria-label={label}>
      <SelectValue>{value === 'all' ? allLabel : renderOption(value)}</SelectValue>
      <TriggerIcon />
    </SelectTrigger>
    <SelectContent align='start' alignItemWithTrigger={false}>
      <SelectGroup>
        <SelectItem value='all'>{allLabel}</SelectItem>
        {options.map(option => (
          <SelectItem key={option} value={option}>
            {renderOption(option)}
          </SelectItem>
        ))}
      </SelectGroup>
    </SelectContent>
  </Select>
)

const downloadCsv = (people: Person[]) => {
  const columns: [string, (person: Person) => string][] = [
    ['Name', person => person.name],
    ['Email', person => person.email],
    ['Job title', person => person.jobTitle],
    ['Company', person => COMPANIES[person.company].label],
    ['Phone', person => person.phone],
    ['LinkedIn', person => person.linkedin],
    ['Account owner', person => OWNERS[person.owner].label]
  ]

  const escape = (value: string) => `"${value.replace(/"/g, '""')}"`

  const csv = [
    columns.map(([header]) => escape(header)).join(','),
    ...people.map(person => columns.map(([, pick]) => escape(pick(person))).join(','))
  ].join('\n')

  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
  const link = document.createElement('a')

  link.href = url
  link.download = 'people.csv'
  link.click()
  URL.revokeObjectURL(url)
}

type RowActionsProps = {
  person: Person
  onView: () => void
  onDelete: () => void
  onDuplicate: () => void
}

const RowActions = ({ person, onView, onDelete, onDuplicate }: RowActionsProps) => (
  <div className='flex items-center justify-center'>
    <DropdownMenu>
      <DropdownMenuTrigger
        data-row-ignore
        className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
        aria-label={`More actions for ${person.name}`}
      >
        <IconPlaceholder
          lucide='EllipsisVerticalIcon'
          tabler='IconDotsVertical'
          hugeicons='EllipsisVertical'
          phosphor='DotsThreeVerticalIcon'
          remixicon='RiMore2Line'
          className='size-4.5'
          aria-hidden='true'
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-40'>
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={onView}>
            <IconPlaceholder
              lucide='EyeIcon'
              tabler='IconEye'
              hugeicons='ViewIcon'
              phosphor='EyeIcon'
              remixicon='RiEyeLine'
              aria-hidden='true'
            />
            <span>View details</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onDuplicate}>
            <IconPlaceholder
              lucide='CopyIcon'
              tabler='IconCopy'
              hugeicons='CopyIcon'
              phosphor='CopyIcon'
              remixicon='RiFileCopyLine'
              aria-hidden='true'
            />
            <span>Duplicate</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem variant='destructive' onClick={onDelete}>
            <IconPlaceholder
              lucide='Trash2Icon'
              tabler='IconTrash'
              hugeicons='Delete02Icon'
              phosphor='TrashIcon'
              remixicon='RiDeleteBinLine'
              aria-hidden='true'
            />
            <span>Delete</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
)

type PatchPerson = (id: string, patch: Partial<Person>) => void

type SectionProps = {
  title: string
  children: ReactNode
}

const Section = ({ title, children }: SectionProps) => {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger className='focus-visible:ring-ring/50 flex w-full items-center justify-between rounded-md py-1 text-left outline-none focus-visible:ring-[3px]'>
        <span className='font-medium'>{title}</span>
        <ChevronDownGlyph className={cn('transition-transform', isOpen && 'rotate-180')} />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className='flex flex-col gap-0.5 pt-2'>{children}</div>
      </CollapsibleContent>
    </Collapsible>
  )
}

type FieldRowProps = {
  icon: ReactNode
  label: string
  children: ReactNode
}

const FieldRow = ({ icon, label, children }: FieldRowProps) => (
  <div className='flex min-h-9 items-center gap-2'>
    <div className='text-muted-foreground flex w-32 shrink-0 items-center gap-2 text-sm'>
      {icon}
      <span className='truncate'>{label}</span>
    </div>
    <div className='min-w-0 flex-1 text-sm'>{children}</div>
  </div>
)

const sheetCellClassName = '-ml-2 w-full'

const HomeTab = ({ person, onPatch }: { person: Person; onPatch: PatchPerson }) => {
  return (
    <div className='flex flex-col gap-5 p-4'>
      <Section title='General'>
        <FieldRow icon={<MailGlyph />} label='Email'>
          <EditableCell
            className={sheetCellClassName}
            label={`${person.name} email`}
            value={person.email}
            validate={validateEmail}
            onCommit={value => onPatch(person.id, { email: value })}
          />
        </FieldRow>
        <FieldRow icon={<PhoneGlyph />} label='Phone'>
          <EditableCell
            className={sheetCellClassName}
            label={`${person.name} phone`}
            value={person.phone}
            validate={validatePhone}
            onCommit={value => onPatch(person.id, { phone: value })}
          />
        </FieldRow>
        <FieldRow icon={<MapPinGlyph />} label='City'>
          <EditableCell
            className={sheetCellClassName}
            label={`${person.name} city`}
            value={person.city}
            validate={optional}
            onCommit={value => onPatch(person.id, { city: value })}
          />
        </FieldRow>
        <FieldRow icon={<MapPinGlyph />} label='Country'>
          <EditableCell
            className={sheetCellClassName}
            label={`${person.name} country`}
            value={person.country}
            validate={optional}
            onCommit={value => onPatch(person.id, { country: value })}
          />
        </FieldRow>
        <FieldRow icon={<UserGlyph />} label='Account owner'>
          <EnumSelect
            className={cn(sheetCellClassName, 'w-full justify-between')}
            value={person.owner}
            label={`${person.name} account owner`}
            options={OWNER_IDS}
            renderOption={renderOwner}
            onChange={value => onPatch(person.id, { owner: value })}
          />
        </FieldRow>
      </Section>

      <Section title='Work'>
        <FieldRow icon={<BuildingGlyph />} label='Company'>
          <EnumSelect
            className={cn(sheetCellClassName, 'w-full justify-between')}
            value={person.company}
            label={`${person.name} company`}
            options={COMPANY_IDS}
            renderOption={renderCompany}
            onChange={value => onPatch(person.id, { company: value })}
          />
        </FieldRow>
        <FieldRow icon={<BriefcaseGlyph />} label='Job title'>
          <EditableCell
            className={sheetCellClassName}
            label={`${person.name} job title`}
            value={person.jobTitle}
            validate={optional}
            onCommit={value => onPatch(person.id, { jobTitle: value })}
          />
        </FieldRow>
        <FieldRow icon={<StarGlyph />} label='Main contact'>
          <EnumSelect
            className={cn(sheetCellClassName, 'w-full justify-between')}
            value={person.mainContact}
            label={`${person.name} main contact`}
            options={CONTACT_ROLE_IDS}
            renderOption={role => (
              <Badge variant='secondary' className='font-normal'>
                {CONTACT_ROLES[role]}
              </Badge>
            )}
            onChange={value => onPatch(person.id, { mainContact: value })}
          />
        </FieldRow>
      </Section>

      <Section title='Social'>
        <FieldRow icon={<LinkGlyph />} label='LinkedIn'>
          <div className='flex items-center'>
            <span className='text-muted-foreground shrink-0 text-sm'>linkedin.com/in/</span>
            <EditableCell
              className='min-w-16 flex-1'
              label={`${person.name} LinkedIn`}
              value={person.linkedin}
              validate={validateHandle}
              onCommit={value => onPatch(person.id, { linkedin: value })}
            />
          </div>
        </FieldRow>
        <FieldRow icon={<AtSignGlyph />} label='X'>
          <div className='flex items-center'>
            <span className='text-muted-foreground shrink-0 text-sm'>x.com/</span>
            <EditableCell
              className='min-w-16 flex-1'
              label={`${person.name} X`}
              value={person.x}
              validate={validateHandle}
              onCommit={value => onPatch(person.id, { x: value })}
            />
          </div>
        </FieldRow>
      </Section>

      <Section title='System'>
        <FieldRow icon={<CalendarGlyph />} label='Created'>
          <span>{formatDate(person.createdAt)}</span>
        </FieldRow>
        <FieldRow icon={<UserGlyph />} label='Created by'>
          <Badge variant='secondary' className='gap-1.5 font-normal'>
            System
          </Badge>
        </FieldRow>
        <FieldRow icon={<CalendarGlyph />} label='Last update'>
          <span>{formatDate(person.updatedAt)}</span>
        </FieldRow>
        <FieldRow icon={<PencilGlyph />} label='Updated by'>
          {renderOwner(person.updatedBy)}
        </FieldRow>
      </Section>
    </div>
  )
}

type Task = { id: string; title: string; due: string; done: boolean }
type Note = { id: string; title: string; body: string; date: string }
type TimelineEvent = { id: string; title: string; detail: string; date: string }
type Activity = { tasks: Task[]; notes: Note[]; events: TimelineEvent[] }
type UpdateActivity = (person: Person, updater: (activity: Activity) => Activity) => void

const todayIso = () => new Date().toISOString().slice(0, 10)

const seedActivity = (person: Person): Activity => {
  const company = COMPANIES[person.company].label
  const firstName = person.name.split(' ')[0]

  return {
    tasks: [
      { id: 'follow-up', title: `Follow up with ${firstName}`, due: '2026-10-10', done: false },
      { id: 'proposal', title: `Send ${company} proposal`, due: '2026-10-12', done: false },
      { id: 'demo', title: 'Schedule product demo', due: '2026-10-15', done: false },
      { id: 'intro', title: 'Send intro email', due: '2026-09-25', done: true }
    ],
    notes: [
      {
        id: 'budget',
        title: 'Budget & timeline',
        body: 'Budget approved for Q4. Decision expected within three weeks after the demo.',
        date: '2026-10-02'
      },
      {
        id: 'discovery',
        title: 'Discovery call summary',
        body: `${firstName} is evaluating tools for the ${person.jobTitle || 'team'} at ${company}. Main pain point is manual reporting.`,
        date: '2026-09-30'
      },
      {
        id: 'stakeholders',
        title: 'Stakeholders',
        body: `Legal and security reviews required before signing. ${OWNERS[person.owner].label} to coordinate.`,
        date: '2026-09-28'
      }
    ],
    events: [
      {
        id: 'updated',
        title: 'Record updated',
        detail: `Details updated by ${OWNERS[person.updatedBy].label}`,
        date: person.updatedAt
      },
      { id: 'call', title: 'Call completed', detail: '24 min discovery call', date: '2026-09-30' },
      { id: 'email', title: 'Email sent', detail: `Intro email to ${firstName} about ${company}`, date: '2026-09-25' },
      { id: 'created', title: 'Contact created', detail: 'Added to CRM by System', date: person.createdAt }
    ]
  }
}

type ComposerKind = 'task' | 'note'

const COMPOSER_COPY: Record<ComposerKind, { label: string; placeholder: string }> = {
  task: { label: 'Add task', placeholder: 'What needs to be done?' },
  note: { label: 'Add note', placeholder: 'Write a note...' }
}

type ComposerProps = {
  kind: ComposerKind
  onSubmit: (value: string) => void
  onCancel: () => void
}

const Composer = ({ kind, onSubmit, onCancel }: ComposerProps) => {
  const [value, setValue] = useState('')
  const { label, placeholder } = COMPOSER_COPY[kind]

  const submit = () => {
    if (!value.trim()) return

    onSubmit(value.trim())
  }

  return (
    <div className='flex flex-col gap-2 rounded-md border p-3'>
      {kind === 'task' ? (
        <Input
          autoFocus
          value={value}
          placeholder={placeholder}
          aria-label={label}
          onChange={event => setValue(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Enter') {
              event.preventDefault()
              submit()
            }
          }}
        />
      ) : (
        <Textarea
          autoFocus
          value={value}
          placeholder={placeholder}
          aria-label={label}
          onChange={event => setValue(event.target.value)}
          className='border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 rounded-md border px-3 py-2 text-sm shadow-xs focus-visible:ring-[3px]'
        />
      )}
      <div className='flex justify-end gap-2'>
        <Button size='sm' variant='ghost' onClick={onCancel}>
          Cancel
        </Button>
        <Button size='sm' onClick={submit} disabled={!value.trim()}>
          {label}
        </Button>
      </div>
    </div>
  )
}

const AddButton = ({ kind, onClick }: { kind: ComposerKind; onClick: () => void }) => (
  <Button size='sm' variant='outline' onClick={onClick}>
    <PlusGlyph className='text-current' />
    {COMPOSER_COPY[kind].label}
  </Button>
)

type TabProps = {
  person: Person
  activity: Activity
  onUpdate: UpdateActivity
}

const useComposer = ({ person, onUpdate }: Pick<TabProps, 'person' | 'onUpdate'>) => {
  const [kind, setKind] = useState<ComposerKind | null>(null)

  const submit = (value: string) => {
    const date = todayIso()
    const id = `${kind}-${Date.now()}`

    onUpdate(person, activity =>
      kind === 'task'
        ? {
            ...activity,
            tasks: [{ id, title: value, due: date, done: false }, ...activity.tasks],
            events: [{ id, title: 'Task added', detail: value, date }, ...activity.events]
          }
        : {
            ...activity,
            notes: [{ id, title: 'Note', body: value, date }, ...activity.notes],
            events: [{ id, title: 'Note added', detail: value, date }, ...activity.events]
          }
    )
    setKind(null)
  }

  return { kind, setKind, submit }
}

const TimelineTab = ({ person, activity, onUpdate }: TabProps) => {
  const { kind, setKind, submit } = useComposer({ person, onUpdate })

  return (
    <div className='flex flex-col gap-4 p-4'>
      <div className='flex flex-wrap gap-2'>
        <AddButton kind='task' onClick={() => setKind('task')} />
        <AddButton kind='note' onClick={() => setKind('note')} />
      </div>
      {kind && <Composer key={kind} kind={kind} onSubmit={submit} onCancel={() => setKind(null)} />}
      <Timeline>
        {activity.events.map((event, index) => {
          const isLast = index === activity.events.length - 1

          return (
            <TimelineItem key={event.id} status='done' className='gap-x-0'>
              {index === 0 ? (
                <TimelineDot
                  status='custom'
                  className='bg-primary/20 flex size-4.5 shrink-0 items-center justify-center rounded-full'
                >
                  <span className='bg-primary size-3 rounded-full' />
                </TimelineDot>
              ) : (
                <TimelineDot status='done' className='my-2.5 size-4.5 border-green-600 bg-green-600 [&>svg]:size-3.5' />
              )}
              {!isLast && <TimelineLine done className='bg-muted min-h-10' />}
              <TimelineHeading className='text-foreground flex w-full items-center justify-between gap-2 pt-2.5 pb-2 pl-4 text-sm font-medium text-wrap'>
                {event.title}
                <span className='text-muted-foreground text-xs font-normal text-nowrap'>{formatDate(event.date)}</span>
              </TimelineHeading>
              <TimelineContent className='pb-3 pl-4'>
                <span className='text-muted-foreground text-sm'>{event.detail}</span>
              </TimelineContent>
            </TimelineItem>
          )
        })}
      </Timeline>
    </div>
  )
}

const TasksTab = ({ person, activity, onUpdate }: TabProps) => {
  const { kind, setKind, submit } = useComposer({ person, onUpdate })

  const toggleTask = (id: string, done: boolean) =>
    onUpdate(person, current => ({
      ...current,
      tasks: current.tasks.map(task => (task.id === id ? { ...task, done } : task))
    }))

  return (
    <div className='flex flex-col gap-3 p-4'>
      <div>
        <AddButton kind='task' onClick={() => setKind('task')} />
      </div>
      {kind && <Composer key={kind} kind='task' onSubmit={submit} onCancel={() => setKind(null)} />}
      <ul className='flex flex-col gap-1'>
        {activity.tasks.map(task => (
          <li key={task.id} className='hover:bg-muted/50 flex items-center gap-3 rounded-md px-2 py-2'>
            <Checkbox
              id={`${person.id}-${task.id}`}
              checked={task.done}
              onCheckedChange={checked => toggleTask(task.id, checked === true)}
            />
            <label
              htmlFor={`${person.id}-${task.id}`}
              className={cn('flex-1 cursor-pointer text-sm', task.done && 'text-muted-foreground line-through')}
            >
              {task.title}
            </label>
            <span className='text-muted-foreground text-xs'>{formatDate(task.due)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const NotesTab = ({ person, activity, onUpdate }: TabProps) => {
  const { kind, setKind, submit } = useComposer({ person, onUpdate })

  return (
    <div className='flex flex-col gap-3 p-4'>
      <div>
        <AddButton kind='note' onClick={() => setKind('note')} />
      </div>
      {kind && <Composer key={kind} kind='note' onSubmit={submit} onCancel={() => setKind(null)} />}
      {activity.notes.map(note => (
        <div key={note.id} className='flex flex-col gap-1 rounded-md border p-3'>
          <div className='flex items-center justify-between gap-2'>
            <p className='text-sm font-medium'>{note.title}</p>
            <span className='text-muted-foreground text-xs'>{formatDate(note.date)}</span>
          </div>
          <p className='text-muted-foreground text-sm'>{note.body}</p>
        </div>
      ))}
    </div>
  )
}

type PersonSheetProps = {
  person: Person | undefined
  activity: Activity | undefined
  onClose: () => void
  onPatch: PatchPerson
  onUpdateActivity: UpdateActivity
}

const PersonSheet = ({ person, activity, onClose, onPatch, onUpdateActivity }: PersonSheetProps) => {
  const [tab, setTab] = useState('home')

  return (
    <Sheet
      open={Boolean(person)}
      onOpenChange={open => {
        if (!open) {
          onClose()
          setTab('home')
        }
      }}
    >
      <SheetContent className='w-full gap-0 overflow-hidden rounded-l-md p-0 sm:max-w-md'>
        {person && activity && (
          <>
            <SheetHeader className='flex-row items-center gap-3 p-4 pr-14'>
              <Avatar className='size-10 after:border-0'>
                <AvatarImage src={person.avatar} alt={person.name} />
                <AvatarFallback>{person.name[0]}</AvatarFallback>
              </Avatar>
              <div className='min-w-0 flex-1'>
                <SheetTitle className='truncate text-base'>{person.name}</SheetTitle>
                <SheetDescription className='text-xs'>Added {formatDate(person.createdAt)}</SheetDescription>
              </div>
              <Badge variant='secondary' className='font-normal'>
                {CONTACT_ROLES[person.mainContact]}
              </Badge>
            </SheetHeader>

            <Tabs value={tab} onValueChange={value => setTab(String(value))} className='min-h-0 flex-1 gap-0'>
              <div className='px-4'>
                <TabsList variant='line' className='w-full justify-start rounded-none border-b p-0'>
                  {[
                    { value: 'home', label: 'Home', count: undefined },
                    { value: 'timeline', label: 'Timeline', count: activity.events.length },
                    { value: 'tasks', label: 'Tasks', count: activity.tasks.length },
                    { value: 'notes', label: 'Notes', count: activity.notes.length }
                  ].map(item => (
                    <TabsTrigger
                      key={item.value}
                      value={item.value}
                      className='border-0 group-data-horizontal/tabs:after:-bottom-[0.5px]'
                    >
                      {item.label}
                      {item.count !== undefined && <Badge>{item.count}</Badge>}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>

              <div className='min-h-0 flex-1 overflow-y-auto'>
                <TabsContent value='home'>
                  <HomeTab person={person} onPatch={onPatch} />
                </TabsContent>
                <TabsContent value='timeline'>
                  <TimelineTab key={person.id} person={person} activity={activity} onUpdate={onUpdateActivity} />
                </TabsContent>
                <TabsContent value='tasks'>
                  <TasksTab key={person.id} person={person} activity={activity} onUpdate={onUpdateActivity} />
                </TabsContent>
                <TabsContent value='notes'>
                  <NotesTab key={person.id} person={person} activity={activity} onUpdate={onUpdateActivity} />
                </TabsContent>
              </div>
            </Tabs>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

const headerLabel = (icon: ReactNode, label: string) => (
  <span className='flex items-center gap-2'>
    {icon}
    {label}
  </span>
)

type SortableRowProps = {
  row: Row<Person>
  arranging: boolean
  onRowClick: (event: MouseEvent<HTMLTableRowElement>, id: string) => void
}

const SortableRow = ({ row, arranging, onRowClick }: SortableRowProps) => {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: row.id,
    disabled: !arranging
  })

  return (
    <TableRow
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      data-state={row.getIsSelected() && 'selected'}
      onClick={event => !arranging && onRowClick(event, row.id)}
      className={cn(
        'group/row bg-background relative',
        arranging ? 'cursor-default' : 'cursor-pointer',
        isDragging && 'bg-muted z-10 shadow-lg'
      )}
    >
      {row.getVisibleCells().map(cell => (
        <TableCell
          key={cell.id}
          style={{ width: `${cell.column.getSize()}px` }}
          className={cn('overflow-hidden border-r p-1 last:border-r-0', cell.column.id === 'select' && 'px-3')}
        >
          {arranging && cell.column.id === 'select' ? (
            <Button
              ref={setActivatorNodeRef}
              type='button'
              variant='ghost'
              size='icon-sm'
              aria-label={`Reorder ${row.original.name}`}
              className='text-muted-foreground hover:text-foreground -mx-1.5 cursor-grab touch-none active:cursor-grabbing'
              {...attributes}
              {...listeners}
            >
              <GripGlyph className='size-4' />
            </Button>
          ) : (
            flexRender(cell.column.columnDef.cell, cell.getContext())
          )}
        </TableCell>
      ))}
    </TableRow>
  )
}

const percentFilled = (people: Person[], pick: (person: Person) => string) =>
  people.length === 0 ? 0 : Math.round((people.filter(person => pick(person).trim()).length / people.length) * 100)

const rowIgnoredSelector = 'input, [role="checkbox"], [role="combobox"], [data-row-ignore]'

const CrmPeopleTable = ({ data }: { data: Person[] }) => {
  const [people, setPeople] = useState(data)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 15 })
  const [search, setSearch] = useState('')
  const [companyFilter, setCompanyFilter] = useState<CompanyId | 'all'>('all')
  const [ownerFilter, setOwnerFilter] = useState<OwnerId | 'all'>('all')
  const [roleFilter, setRoleFilter] = useState<ContactRole | 'all'>('all')
  const [arrangeSnapshot, setArrangeSnapshot] = useState<Person[] | null>(null)
  const arranging = arrangeSnapshot !== null

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const [activities, setActivities] = useState<Record<string, Activity>>({})

  const selectedPerson = people.find(person => person.id === selectedId)

  const updateActivity = useCallback<UpdateActivity>(
    (person, updater) =>
      setActivities(previous => ({ ...previous, [person.id]: updater(previous[person.id] ?? seedActivity(person)) })),
    []
  )

  const filteredPeople = useMemo(() => {
    const query = search.trim().toLowerCase()

    return people.filter(
      person =>
        (companyFilter === 'all' || person.company === companyFilter) &&
        (ownerFilter === 'all' || person.owner === ownerFilter) &&
        (roleFilter === 'all' || person.mainContact === roleFilter) &&
        (!query ||
          [person.name, person.email, person.jobTitle, COMPANIES[person.company].label].some(value =>
            value.toLowerCase().includes(query)
          ))
    )
  }, [people, search, companyFilter, ownerFilter, roleFilter])

  const activeFilterCount = [companyFilter, ownerFilter, roleFilter].filter(value => value !== 'all').length

  const resetPage = () => setPagination(previous => ({ ...previous, pageIndex: 0 }))

  const clearFilters = () => {
    setSearch('')
    setCompanyFilter('all')
    setOwnerFilter('all')
    setRoleFilter('all')
    resetPage()
  }

  const addPerson = () => {
    const today = todayIso()

    setPeople(previous => [
      {
        id: `CT-${Date.now()}`,
        name: 'New contact',
        avatar: '',
        email: 'new.contact@example.com',
        jobTitle: '',
        company: 'airbnb',
        phone: '',
        linkedin: '',
        x: '',
        city: '',
        country: '',
        owner: CURRENT_USER,
        mainContact: 'primary',
        createdAt: today,
        updatedAt: today,
        updatedBy: CURRENT_USER
      },
      ...previous
    ])
    clearFilters()
    toast.success('Contact added')
  }

  const patchPerson = useCallback<PatchPerson>(
    (id, patch) =>
      setPeople(previous =>
        previous.map(person =>
          person.id === id
            ? { ...person, ...patch, updatedAt: new Date().toISOString().slice(0, 10), updatedBy: CURRENT_USER }
            : person
        )
      ),
    []
  )

  const columns = useMemo<ColumnDef<Person>[]>(() => {
    const deletePerson = (id: string) => {
      setPeople(previous => previous.filter(person => person.id !== id))
      setSelectedId(current => (current === id ? null : current))
    }

    const duplicatePerson = (id: string) => {
      setPeople(previous => {
        const index = previous.findIndex(person => person.id === id)

        if (index === -1) return previous

        const copy = { ...previous[index], id: `${id}-copy-${Date.now()}` }

        return [...previous.slice(0, index + 1), copy, ...previous.slice(index + 1)]
      })
      toast.success('Contact duplicated')
    }

    return [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected()}
            onCheckedChange={value => table.toggleAllPageRowsSelected(Boolean(value))}
            aria-label='Select all'
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={value => row.toggleSelected(Boolean(value))}
            aria-label={`Select ${row.original.name}`}
          />
        ),
        size: 48
      },
      {
        id: 'name',
        header: () => headerLabel(<UserGlyph />, 'Name'),
        cell: ({ row }) => (
          <div className='flex items-center gap-1 pl-1'>
            <Avatar className='size-6 shrink-0 after:border-0'>
              <AvatarImage src={row.original.avatar} alt='' />
              <AvatarFallback className='text-xs'>{row.original.name[0]}</AvatarFallback>
            </Avatar>
            <EditableCell
              label={`${row.original.name} name`}
              value={row.original.name}
              validate={validateName}
              onCommit={value => patchPerson(row.original.id, { name: value })}
              className='min-w-0 flex-1 font-medium'
            />
            <Button
              size='icon-xs'
              variant='ghost'
              aria-label={`Open ${row.original.name}`}
              onClick={() => setSelectedId(row.original.id)}
              className='shrink-0 opacity-0 transition-opacity group-hover/row:opacity-100 focus-visible:opacity-100'
            >
              <ExternalLinkGlyph className='size-3.5' />
            </Button>
          </div>
        ),
        size: 220
      },
      {
        id: 'email',
        header: () => headerLabel(<MailGlyph />, 'Email'),
        cell: ({ row }) => (
          <EditableCell
            label={`${row.original.name} email`}
            value={row.original.email}
            validate={validateEmail}
            onCommit={value => patchPerson(row.original.id, { email: value })}
            className='text-muted-foreground'
            leading={<MailGlyph />}
          />
        ),
        size: 250
      },
      {
        id: 'jobTitle',
        header: () => headerLabel(<BriefcaseGlyph />, 'Job title'),
        cell: ({ row }) => (
          <EditableCell
            label={`${row.original.name} job title`}
            value={row.original.jobTitle}
            validate={optional}
            onCommit={value => patchPerson(row.original.id, { jobTitle: value })}
          />
        ),
        size: 200
      },
      {
        id: 'company',
        header: () => headerLabel(<BuildingGlyph />, 'Company'),
        cell: ({ row }) => (
          <EnumSelect
            value={row.original.company}
            className='w-40'
            label={`${row.original.name} company`}
            options={COMPANY_IDS}
            renderOption={renderCompany}
            onChange={value => patchPerson(row.original.id, { company: value })}
          />
        ),
        size: 180
      },
      {
        id: 'phone',
        header: () => headerLabel(<PhoneGlyph />, 'Phone'),
        cell: ({ row }) => (
          <EditableCell
            label={`${row.original.name} phone`}
            value={row.original.phone}
            validate={validatePhone}
            onCommit={value => patchPerson(row.original.id, { phone: value })}
            className='text-muted-foreground'
          />
        ),
        size: 180
      },
      {
        id: 'linkedin',
        header: () => headerLabel(<LinkGlyph />, 'LinkedIn'),
        cell: ({ row }) => (
          <EditableCell
            label={`${row.original.name} LinkedIn`}
            value={row.original.linkedin}
            validate={validateHandle}
            onCommit={value => patchPerson(row.original.id, { linkedin: value })}
            className='text-muted-foreground'
            leading={<LinkGlyph />}
          />
        ),
        size: 170
      },
      {
        id: 'owner',
        header: () => headerLabel(<UserGlyph />, 'Account owner'),
        cell: ({ row }) => (
          <EnumSelect
            value={row.original.owner}
            className='w-40'
            label={`${row.original.name} account owner`}
            options={OWNER_IDS}
            renderOption={renderOwner}
            onChange={value => patchPerson(row.original.id, { owner: value })}
          />
        ),
        size: 180
      },
      {
        id: 'actions',
        header: () => <span className='sr-only'>Actions</span>,
        cell: ({ row }) => (
          <RowActions
            person={row.original}
            onView={() => setSelectedId(row.original.id)}
            onDelete={() => deletePerson(row.original.id)}
            onDuplicate={() => duplicatePerson(row.original.id)}
          />
        ),
        size: 56
      }
    ]
  }, [patchPerson])

  const table = useReactTable({
    data: filteredPeople,
    columns,
    autoResetPageIndex: false,
    getRowId: row => row.id,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    state: { rowSelection, pagination }
  })

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: table.getState().pagination.pageIndex + 1,
    totalPages: table.getPageCount(),
    paginationItemsToDisplay: 5
  })

  const { pageIndex, pageSize } = table.getState().pagination

  const footerStats: Record<string, string> = {
    name: `${filteredPeople.length} people`,
    email: `${percentFilled(filteredPeople, person => person.email)}% filled`,
    jobTitle: `${percentFilled(filteredPeople, person => person.jobTitle)}% filled`,
    phone: `${percentFilled(filteredPeople, person => person.phone)}% filled`,
    linkedin: `${percentFilled(filteredPeople, person => person.linkedin)}% filled`
  }

  const pageCount = table.getPageCount()

  useEffect(() => {
    if (pageIndex > 0 && pageIndex >= pageCount) {
      setPagination(previous => ({ ...previous, pageIndex: Math.max(0, pageCount - 1) }))
    }
  }, [pageIndex, pageCount])

  const selectedRows = table.getSelectedRowModel().rows.map(row => row.original)

  const deleteSelected = () => {
    const ids = new Set(selectedRows.map(person => person.id))

    setPeople(previous => previous.filter(person => !ids.has(person.id)))
    setSelectedId(current => (current && ids.has(current) ? null : current))
    setRowSelection({})
    toast.success(`${ids.size} ${ids.size === 1 ? 'contact' : 'contacts'} deleted`)
  }

  const startArranging = () => {
    setRowSelection({})
    setSelectedId(null)
    setArrangeSnapshot(people)
  }

  const cancelArranging = () => {
    if (arrangeSnapshot) setPeople(arrangeSnapshot)
    setArrangeSnapshot(null)
  }

  const saveArranging = () => {
    setArrangeSnapshot(null)
    toast.success('Row order saved')
  }

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return

    setPeople(previous => {
      const from = previous.findIndex(person => person.id === active.id)
      const to = previous.findIndex(person => person.id === over.id)

      return from < 0 || to < 0 ? previous : arrayMove(previous, from, to)
    })
  }

  const handleRowClick = (event: MouseEvent<HTMLTableRowElement>, id: string) => {
    const target = event.target as HTMLElement

    if (!event.currentTarget.contains(target) || target.closest(rowIgnoredSelector)) return

    setSelectedId(id)
  }

  return (
    <div className='bg-sidebar w-full rounded-lg'>
      <div className='flex flex-wrap items-center justify-between gap-3 px-4 py-4'>
        <div className='flex min-w-0 flex-col gap-1'>
          <span className='text-base font-semibold'>People &amp; Companies</span>
          <span className='text-muted-foreground flex flex-wrap items-center gap-x-2 text-xs'>
            <span>{people.length} contacts</span>
            <span aria-hidden='true'>•</span>
            <span>{new Set(people.map(person => person.company)).size} companies</span>
            <span aria-hidden='true'>•</span>
            <span>{people.filter(person => !person.phone).length} missing phone</span>
          </span>
        </div>
        <div className='flex items-center gap-2'>
          <Button variant='outline' onClick={() => downloadCsv(filteredPeople)}>
            <DownloadGlyph className='text-current' />
            Export
          </Button>
          <Button onClick={addPerson}>
            <PlusGlyph className='text-current' />
            Add person
          </Button>
        </div>
      </div>

      <div className='bg-background mx-1 mb-1 overflow-hidden rounded-md border'>
        <div className='flex flex-wrap items-center gap-2 border-b p-4'>
          <div className='relative w-full sm:max-w-64'>
            <SearchGlyph className='pointer-events-none absolute top-1/2 left-3 -translate-y-1/2' />
            <Input
              value={search}
              onChange={event => {
                setSearch(event.target.value)
                resetPage()
              }}
              placeholder='Search people or company'
              aria-label='Search people'
              className='pl-9'
            />
          </div>
          <FilterSelect
            label='Filter by company'
            allLabel='All companies'
            value={companyFilter}
            options={COMPANY_IDS}
            renderOption={renderCompany}
            onChange={value => {
              setCompanyFilter(value)
              resetPage()
            }}
          />
          <FilterSelect
            label='Filter by account owner'
            allLabel='All owners'
            value={ownerFilter}
            options={OWNER_IDS}
            renderOption={renderOwner}
            onChange={value => {
              setOwnerFilter(value)
              resetPage()
            }}
          />
          <FilterSelect
            label='Filter by main contact'
            allLabel='All contact types'
            value={roleFilter}
            options={CONTACT_ROLE_IDS}
            renderOption={role => CONTACT_ROLES[role]}
            onChange={value => {
              setRoleFilter(value)
              resetPage()
            }}
          />
          {(activeFilterCount > 0 || search) && (
            <Button variant='ghost' onClick={clearFilters}>
              <XGlyph className='text-current' />
              Clear
            </Button>
          )}
          <Button variant='outline' className='sm:ml-auto' onClick={startArranging} disabled={arranging}>
            <ArrowsSortGlyph className='text-current' />
            Rearrange
          </Button>
        </div>

        {!arranging && selectedRows.length > 0 && (
          <div className='bg-muted/40 flex items-center justify-between gap-3 border-b px-3 py-2'>
            <div className='flex items-center gap-2'>
              <Button size='icon-sm' variant='ghost' aria-label='Clear selection' onClick={() => setRowSelection({})}>
                <XGlyph className='text-current' />
              </Button>
              <span className='text-sm whitespace-nowrap' aria-live='polite'>
                {selectedRows.length} selected
              </span>
            </div>
            <div className='flex items-center gap-2'>
              <Button size='sm' variant='outline' onClick={() => downloadCsv(selectedRows)}>
                <DownloadGlyph className='text-current' />
                Export
              </Button>
              <Button size='sm' variant='destructive' onClick={deleteSelected}>
                <TrashGlyph className='text-current' />
                Delete
              </Button>
            </div>
          </div>
        )}

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          modifiers={[restrictToVerticalAxis]}
          onDragEnd={handleDragEnd}
        >
          <Table className='min-w-300 table-fixed' style={{ width: `${table.getTotalSize()}px` }}>
            <TableHeader>
              {table.getHeaderGroups().map(headerGroup => (
                <TableRow key={headerGroup.id} className='hover:bg-transparent'>
                  {headerGroup.headers.map(header => (
                    <TableHead
                      key={header.id}
                      style={{ width: `${header.getSize()}px` }}
                      className='text-muted-foreground h-10 border-r px-3 last:border-r-0'
                    >
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length ? (
                <SortableContext
                  items={table.getRowModel().rows.map(row => row.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {table.getRowModel().rows.map(row => (
                    <SortableRow key={row.id} row={row} arranging={arranging} onRowClick={handleRowClick} />
                  ))}
                </SortableContext>
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className='h-24 text-center'>
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
            <TableFooter className='bg-transparent'>
              {arranging ? (
                <TableRow className='hover:bg-transparent'>
                  <TableCell colSpan={columns.length} className='px-3 py-2'>
                    <div className='flex flex-wrap items-center justify-between gap-2'>
                      <span className='text-muted-foreground text-xs'>Drag the handles to adjust the row order.</span>
                      <div className='flex items-center gap-2'>
                        <Button size='sm' variant='outline' onClick={cancelArranging}>
                          Cancel
                        </Button>
                        <Button size='sm' onClick={saveArranging}>
                          Save
                        </Button>
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                <TableRow className='hover:bg-transparent'>
                  {table.getVisibleLeafColumns().map(column => (
                    <TableCell
                      key={column.id}
                      className='text-muted-foreground border-r px-3 py-3 text-xs last:border-r-0'
                    >
                      {footerStats[column.id]}
                    </TableCell>
                  ))}
                </TableRow>
              )}
            </TableFooter>
          </Table>
        </DndContext>

        <div className='flex items-center justify-between gap-3 border-t px-4 py-3 max-md:flex-col'>
          <p className='text-muted-foreground text-sm whitespace-nowrap' aria-live='polite'>
            {table.getFilteredSelectedRowModel().rows.length} of {table.getRowCount()} row(s) selected.
          </p>

          <div className='flex items-center gap-4 max-sm:flex-col sm:gap-6'>
            <div className='flex items-center gap-2'>
              <span className='text-muted-foreground text-sm whitespace-nowrap'>Rows per page</span>
              <Select
                value={`${pageSize}`}
                onValueChange={(value: string | null) => value && table.setPageSize(Number(value))}
              >
                <SelectTrigger className={cn('w-17.5', hideDefaultTriggerIcon)}>
                  <SelectValue />
                  <TriggerIcon />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false} className='min-w-17.5'>
                  <SelectGroup>
                    {PAGE_SIZE_ITEMS.map(item => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className='flex items-center gap-1.5'>
              <Button
                className='disabled:pointer-events-none disabled:opacity-50'
                variant='ghost'
                size='icon-sm'
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                aria-label='Go to previous page'
              >
                <IconPlaceholder
                  lucide='ChevronLeftIcon'
                  tabler='IconChevronLeft'
                  hugeicons='ArrowLeft01Icon'
                  phosphor='CaretLeftIcon'
                  remixicon='RiArrowLeftSLine'
                  aria-hidden='true'
                />
              </Button>

              {showLeftEllipsis && <span className='text-muted-foreground px-1 text-sm'>...</span>}

              {pages.map(page => {
                const isActive = page === pageIndex + 1

                return (
                  <Button
                    key={page}
                    size='icon-sm'
                    variant={isActive ? 'secondary' : 'ghost'}
                    onClick={() => table.setPageIndex(page - 1)}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {page}
                  </Button>
                )
              })}

              {showRightEllipsis && <span className='text-muted-foreground px-1 text-sm'>...</span>}

              <Button
                className='disabled:pointer-events-none disabled:opacity-50'
                variant='ghost'
                size='icon-sm'
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                aria-label='Go to next page'
              >
                <IconPlaceholder
                  lucide='ChevronRightIcon'
                  tabler='IconChevronRight'
                  hugeicons='ArrowRight01Icon'
                  phosphor='CaretRightIcon'
                  remixicon='RiArrowRightSLine'
                  aria-hidden='true'
                />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <PersonSheet
        person={selectedPerson}
        activity={selectedPerson && (activities[selectedPerson.id] ?? seedActivity(selectedPerson))}
        onClose={() => setSelectedId(null)}
        onPatch={patchPerson}
        onUpdateActivity={updateActivity}
      />
    </div>
  )
}

export default CrmPeopleTable
