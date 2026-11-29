'use client'

// React Imports
import { useId, useState, type FormEvent, type ReactNode } from 'react'

// Third-party Imports
import { z } from 'zod'

// Component Imports
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea
} from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { TooltipProvider } from '@/components/ui/tooltip'
import {
  CheckCircleGlyph,
  ClockGlyph,
  DetailPanel,
  DetailRow,
  FormSection,
  GlobeGlyph,
  HintTip,
  PackageGlyph,
  PencilGlyph,
  PlusGlyph,
  ResetGlyph,
  ReturnGlyph,
  SlidersGlyph,
  StarGlyph,
  StoreGlyph,
  TagGlyph,
  TruckGlyph
} from './form-section'

// Util Imports
import { cn } from '@/lib/utils'

export const countryOptions = [
  { value: 'US', label: 'United States' },
  { value: 'CA', label: 'Canada' },
  { value: 'GB', label: 'United Kingdom' },
  { value: 'DE', label: 'Germany' },
  { value: 'AU', label: 'Australia' },
  { value: 'IN', label: 'India' }
] as const

export const handlingOptions = [
  { value: 'same-day', label: 'Same day' },
  { value: '1-day', label: '1 business day' },
  { value: '2-days', label: '2 business days' }
] as const

export const returnWindowOptions = [
  { value: '14', label: '14 days' },
  { value: '30', label: '30 days' },
  { value: '60', label: '60 days' },
  { value: '90', label: '90 days' }
] as const

export const labelPayerOptions = [
  { value: 'store', label: 'Store pays', description: 'Prepaid return labels are emailed to the customer.' },
  { value: 'customer', label: 'Customer pays', description: 'Return shipping is deducted from the refund.' },
  { value: 'split', label: 'Split the cost', description: 'Free on defects, paid by the customer otherwise.' }
] as const

export const conditionOptions = [
  { key: 'requireUnused', label: 'Item must be unused and unwashed' },
  { key: 'requireTags', label: 'Original tags must be attached' },
  { key: 'requirePackaging', label: 'Original packaging is required' }
] as const

export const policyNoteLimit = 400

const moneyPattern = /^\d{1,5}(\.\d{1,2})?$/

const money = (label: string) => z.string().trim().regex(moneyPattern, `Enter a valid ${label}`)

export const warehouseSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(1, 'Name is required').max(40, 'Keep it under 40 characters'),
  address: z.string().trim().min(1, 'Street address is required').max(80, 'Keep it under 80 characters'),
  city: z.string().trim().min(1, 'City is required').max(40, 'Keep it under 40 characters'),
  country: z.string(),
  cutoff: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Enter a valid time'),
  handling: z.enum(['same-day', '1-day', '2-days']),
  primary: z.boolean(),
  active: z.boolean()
})

export const zoneSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(1, 'Zone name is required').max(40, 'Keep it under 40 characters'),
  regions: z.string().trim().min(1, 'List at least one region').max(80, 'Keep it under 80 characters'),
  rate: money('rate'),
  freeOver: z
    .string()
    .trim()
    .refine(value => value === '' || moneyPattern.test(value), 'Enter a valid amount'),
  eta: z.string().trim().min(1, 'Add a delivery estimate').max(24, 'Keep it under 24 characters'),
  active: z.boolean()
})

export const profileSchema = z.object({
  defaultCarrier: z.string().min(1, 'Choose a default carrier'),
  handlingFee: money('fee'),
  showEstimates: z.boolean()
})

export const returnsSchema = z
  .object({
    returnsEnabled: z.boolean(),
    returnWindow: z.enum(['14', '30', '60', '90']),
    restockingFee: z
      .string()
      .trim()
      .regex(/^\d{1,2}$/, 'Enter a whole percentage from 0 to 50')
      .refine(value => Number(value) <= 50, 'Enter a whole percentage from 0 to 50'),
    labelPayer: z.enum(['store', 'customer', 'split']),
    requireUnused: z.boolean(),
    requireTags: z.boolean(),
    requirePackaging: z.boolean(),
    autoApprove: z.boolean(),
    policyNote: z.string().max(policyNoteLimit, `Keep the note under ${policyNoteLimit} characters`)
  })
  .superRefine((values, context) => {
    if (values.returnsEnabled && values.policyNote.trim().length < 20) {
      context.addIssue({
        code: 'custom',
        path: ['policyNote'],
        message: 'Describe your policy in at least 20 characters'
      })
    }
  })

export type Warehouse = z.infer<typeof warehouseSchema>
export type Zone = z.infer<typeof zoneSchema>
export type ShippingProfile = z.infer<typeof profileSchema>
export type ReturnPolicy = z.infer<typeof returnsSchema>

export type Carrier = {
  id: string
  name: string
  service: string
  multiplier: number
  enabled: boolean
}

export type FieldErrors = Record<string, string>

export const validate = <T extends z.ZodType>(schema: T, value: unknown) => {
  const result = schema.safeParse(value)

  if (result.success) return { data: result.data as z.infer<T>, errors: {} as FieldErrors }

  const errors: FieldErrors = {}

  for (const issue of result.error.issues) {
    const key = issue.path.join('.')

    if (!errors[key]) errors[key] = issue.message
  }

  return { data: undefined, errors }
}

export const defaultWarehouses: Warehouse[] = [
  {
    id: 'wh-portland',
    name: 'Portland Fulfillment Hub',
    address: '418 Market Street, Dock 6',
    city: 'Portland, OR 97205',
    country: 'US',
    cutoff: '14:00',
    handling: 'same-day',
    primary: true,
    active: true
  }
]

export const defaultZones: Zone[] = [
  {
    id: 'zone-domestic',
    name: 'Domestic',
    regions: 'United States (48 states)',
    rate: '6.50',
    freeOver: '75',
    eta: '3-5 business days',
    active: true
  }
]

export const defaultCarriers: Carrier[] = [
  { id: 'ups', name: 'UPS Ground', service: 'Tracked, signature optional', multiplier: 1, enabled: true },
  { id: 'fedex', name: 'FedEx Express', service: 'Tracked, priority handling', multiplier: 1.35, enabled: false },
  { id: 'usps', name: 'USPS Priority Mail', service: 'Tracked, 1-3 business days', multiplier: 0.9, enabled: true },
  { id: 'dhl', name: 'DHL Express', service: 'Tracked, international priority', multiplier: 1.6, enabled: false }
]

export const defaultProfile: ShippingProfile = {
  defaultCarrier: 'ups',
  handlingFee: '1.50',
  showEstimates: true
}

export const defaultReturns: ReturnPolicy = {
  returnsEnabled: true,
  returnWindow: '30',
  restockingFee: '0',
  labelPayer: 'split',
  requireUnused: true,
  requireTags: true,
  requirePackaging: false,
  autoApprove: false,
  policyNote:
    'Returns are accepted within 30 days of delivery. Refunds are issued to the original payment method within 5 business days of receiving the parcel.'
}

export const blankWarehouse: Warehouse = {
  id: '',
  name: '',
  address: '',
  city: '',
  country: 'US',
  cutoff: '14:00',
  handling: '1-day',
  primary: false,
  active: true
}

export const blankZone: Zone = { id: '', name: '', regions: '', rate: '', freeOver: '', eta: '', active: true }

export const formatMoney = (value: string) => `$${Number(value).toFixed(2)}`

export const formatTime = (value: string) => {
  const [hours, minutes] = value.split(':').map(Number)

  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${hours >= 12 ? 'PM' : 'AM'}`
}

type BaseProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const triggerClassName = 'h-9 w-full px-3 data-[size=default]:h-9'

const countryItems = countryOptions.map(option => ({ value: option.value, label: option.label }))
const handlingItems = handlingOptions.map(option => ({ value: option.value, label: option.label }))
const windowItems = returnWindowOptions.map(option => ({ value: option.value, label: option.label }))

const Field = ({
  id,
  label,
  error,
  tip,
  children
}: {
  id: string
  label: string
  error?: string
  tip?: string
  children: ReactNode
}) => (
  <div className='space-y-1.5'>
    <div className='flex items-center gap-1.5'>
      <Label htmlFor={id} className='text-sm'>
        {label}
      </Label>
      {tip && <HintTip text={tip} />}
    </div>
    {children}
    {error && (
      <p id={`${id}-error`} role='alert' className='text-destructive text-xs'>
        {error}
      </p>
    )}
  </div>
)

const SwitchRow = ({
  id,
  label,
  description,
  checked,
  disabled,
  onCheckedChange
}: {
  id: string
  label: string
  description: string
  checked: boolean
  disabled?: boolean
  onCheckedChange: (checked: boolean) => void
}) => (
  <Card className='gap-0 py-0 shadow-none'>
    <CardContent className='flex flex-row items-center justify-between gap-3 px-3 py-2'>
      <div className='space-y-0.5'>
        <Label htmlFor={id} className='text-sm font-medium'>
          {label}
        </Label>
        <p className='text-muted-foreground text-xs leading-4'>{description}</p>
      </div>
      <Switch id={id} checked={checked} disabled={disabled} onCheckedChange={onCheckedChange} />
    </CardContent>
  </Card>
)

const DialogShell = ({
  open,
  onOpenChange,
  title,
  description,
  submitLabel,
  submitIcon,
  onSubmit,
  destructive,
  className,
  children
}: BaseProps & {
  title: string
  description: string
  submitLabel: string
  submitIcon?: ReactNode
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  destructive?: ReactNode
  className?: string
  children: ReactNode
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className={cn('max-h-[90vh] gap-3 overflow-y-auto p-4 sm:max-w-md', className)}>
      <form onSubmit={onSubmit} className='space-y-3' noValidate>
        <DialogHeader className='space-y-1'>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {children}

        <DialogFooter className='sm:items-center'>
          {destructive}
          <DialogClose render={<Button type='button' variant='outline' />}>Cancel</DialogClose>
          <Button type='submit'>
            {submitIcon}
            {submitLabel}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
)

const DeleteButton = ({ label, onConfirm }: { label: string; onConfirm: () => void }) => {
  const [confirming, setConfirming] = useState(false)

  return (
    <Button
      type='button'
      variant={confirming ? 'destructive' : 'ghost'}
      className={cn('sm:mr-auto', !confirming && 'text-destructive hover:text-destructive')}
      onClick={() => (confirming ? onConfirm() : setConfirming(true))}
      onBlur={() => setConfirming(false)}
    >
      {confirming ? 'Click again to confirm' : label}
    </Button>
  )
}

export const WarehouseDialog = ({
  open,
  onOpenChange,
  warehouse,
  onSave,
  onDelete
}: BaseProps & {
  warehouse: Warehouse | null
  onSave: (warehouse: Warehouse) => void
  onDelete: (id: string) => void
}) => {
  const id = useId()
  const [values, setValues] = useState<Warehouse>(warehouse ?? blankWarehouse)
  const [errors, setErrors] = useState<FieldErrors>({})

  const set = <K extends keyof Warehouse>(key: K, value: Warehouse[K]) => {
    setValues(current => ({ ...current, [key]: value }))
    setErrors(current => ({ ...current, [key]: '' }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const result = validate(warehouseSchema, values)

    if (!result.data) {
      setErrors(result.errors)

      return
    }

    onSave({ ...result.data, id: warehouse?.id || `wh-${Date.now()}` })
  }

  return (
    <DialogShell
      open={open}
      onOpenChange={onOpenChange}
      title={warehouse ? 'Edit warehouse' : 'Add warehouse'}
      description='Orders are routed to active locations based on cut-off and handling time.'
      submitLabel={warehouse ? 'Save changes' : 'Add warehouse'}
      submitIcon={warehouse ? undefined : <PlusGlyph />}
      onSubmit={handleSubmit}
      destructive={
        warehouse && !warehouse.primary ? (
          <DeleteButton label='Delete warehouse' onConfirm={() => onDelete(warehouse.id)} />
        ) : undefined
      }
    >
      <Field id={`${id}-name`} label='Name' error={errors.name}>
        <Input
          id={`${id}-name`}
          value={values.name}
          onChange={event => set('name', event.target.value)}
          placeholder='e.g. Austin Pick and Pack'
          aria-invalid={!!errors.name}
        />
      </Field>
      <Field id={`${id}-address`} label='Street address' error={errors.address}>
        <Input
          id={`${id}-address`}
          value={values.address}
          onChange={event => set('address', event.target.value)}
          placeholder='1200 Congress Avenue'
          aria-invalid={!!errors.address}
        />
      </Field>
      <div className='grid grid-cols-2 gap-3'>
        <Field id={`${id}-city`} label='City and postal code' error={errors.city}>
          <Input
            id={`${id}-city`}
            value={values.city}
            onChange={event => set('city', event.target.value)}
            placeholder='Austin, TX 78701'
            aria-invalid={!!errors.city}
          />
        </Field>
        <Field id={`${id}-country`} label='Country'>
          <Select
            items={countryItems}
            value={values.country}
            onValueChange={value => {
              if (value) set('country', value)
            }}
          >
            <SelectTrigger id={`${id}-country`} className={triggerClassName}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className='border-input border ring-0'>
              <SelectGroup className='p-1'>
                {countryOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
        <Field id={`${id}-cutoff`} label='Same-day cut-off' error={errors.cutoff}>
          <Input
            id={`${id}-cutoff`}
            type='time'
            value={values.cutoff}
            onChange={event => set('cutoff', event.target.value)}
            aria-invalid={!!errors.cutoff}
          />
        </Field>
        <Field id={`${id}-handling`} label='Handling time'>
          <Select
            items={handlingItems}
            value={values.handling}
            onValueChange={value => {
              if (value) set('handling', value as Warehouse['handling'])
            }}
          >
            <SelectTrigger id={`${id}-handling`} className={triggerClassName}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className='border-input border ring-0'>
              <SelectGroup className='p-1'>
                {handlingOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
      </div>
      <SwitchRow
        id={`${id}-active`}
        label='Ships orders'
        description={
          warehouse?.primary ? 'The primary warehouse always ships orders.' : 'Pause to stop routing orders here.'
        }
        checked={values.active}
        disabled={values.primary}
        onCheckedChange={checked => set('active', checked)}
      />
      <SwitchRow
        id={`${id}-primary`}
        label='Primary warehouse'
        description={
          warehouse?.primary
            ? 'Make another warehouse primary to change this.'
            : 'Default origin for rates and returns. Replaces the current primary.'
        }
        checked={values.primary}
        disabled={warehouse?.primary}
        onCheckedChange={checked =>
          setValues(current => ({ ...current, primary: checked, active: checked || current.active }))
        }
      />
    </DialogShell>
  )
}

export const ZoneDialog = ({
  open,
  onOpenChange,
  zone,
  onSave,
  onDelete
}: BaseProps & {
  zone: Zone | null
  onSave: (zone: Zone) => void
  onDelete: (id: string) => void
}) => {
  const id = useId()
  const [values, setValues] = useState<Zone>(zone ?? blankZone)
  const [errors, setErrors] = useState<FieldErrors>({})

  const set = <K extends keyof Zone>(key: K, value: Zone[K]) => {
    setValues(current => ({ ...current, [key]: value }))
    setErrors(current => ({ ...current, [key]: '' }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const result = validate(zoneSchema, values)

    if (!result.data) {
      setErrors(result.errors)

      return
    }

    onSave({ ...result.data, id: zone?.id || `zone-${Date.now()}` })
  }

  return (
    <DialogShell
      open={open}
      onOpenChange={onOpenChange}
      title={zone ? 'Edit shipping zone' : 'Add shipping zone'}
      description='Set a flat rate for a group of destinations, with an optional free shipping threshold.'
      submitLabel={zone ? 'Save changes' : 'Add zone'}
      submitIcon={zone ? undefined : <PlusGlyph />}
      onSubmit={handleSubmit}
      destructive={zone ? <DeleteButton label='Delete zone' onConfirm={() => onDelete(zone.id)} /> : undefined}
    >
      <Field id={`${id}-name`} label='Zone name' error={errors.name}>
        <Input
          id={`${id}-name`}
          value={values.name}
          onChange={event => set('name', event.target.value)}
          placeholder='e.g. Asia Pacific'
          aria-invalid={!!errors.name}
        />
      </Field>
      <Field
        id={`${id}-regions`}
        label='Regions'
        error={errors.regions}
        tip='Separate countries or states with commas.'
      >
        <Input
          id={`${id}-regions`}
          value={values.regions}
          onChange={event => set('regions', event.target.value)}
          placeholder='Japan, Singapore, Australia'
          aria-invalid={!!errors.regions}
        />
      </Field>
      <div className='grid grid-cols-2 gap-3'>
        <Field id={`${id}-rate`} label='Flat rate' error={errors.rate}>
          <InputGroup className='h-9'>
            <InputGroupAddon>
              <InputGroupText>$</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput
              id={`${id}-rate`}
              inputMode='decimal'
              placeholder='24.00'
              value={values.rate}
              onChange={event => set('rate', event.target.value)}
              aria-invalid={!!errors.rate}
            />
          </InputGroup>
        </Field>
        <Field id={`${id}-free`} label='Free shipping over' error={errors.freeOver}>
          <InputGroup className='h-9'>
            <InputGroupAddon>
              <InputGroupText>$</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput
              id={`${id}-free`}
              inputMode='decimal'
              placeholder='Not offered'
              value={values.freeOver}
              onChange={event => set('freeOver', event.target.value)}
              aria-invalid={!!errors.freeOver}
            />
          </InputGroup>
        </Field>
      </div>
      <Field id={`${id}-eta`} label='Delivery estimate' error={errors.eta}>
        <Input
          id={`${id}-eta`}
          value={values.eta}
          onChange={event => set('eta', event.target.value)}
          placeholder='7-12 business days'
          aria-invalid={!!errors.eta}
        />
      </Field>
      <SwitchRow
        id={`${id}-active`}
        label='Zone is active'
        description='Inactive zones are hidden from checkout.'
        checked={values.active}
        onCheckedChange={checked => set('active', checked)}
      />
    </DialogShell>
  )
}

export const ProfileDialog = ({
  open,
  onOpenChange,
  profile,
  carriers,
  onSave
}: BaseProps & {
  profile: ShippingProfile
  carriers: Carrier[]
  onSave: (profile: ShippingProfile) => void
}) => {
  const id = useId()
  const [values, setValues] = useState(profile)
  const [errors, setErrors] = useState<FieldErrors>({})

  const enabled = carriers.filter(carrier => carrier.enabled)
  const carrierItems = enabled.map(carrier => ({ value: carrier.id, label: carrier.name }))

  const set = <K extends keyof ShippingProfile>(key: K, value: ShippingProfile[K]) => {
    setValues(current => ({ ...current, [key]: value }))
    setErrors(current => ({ ...current, [key]: '' }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const result = validate(profileSchema, values)

    if (!result.data) {
      setErrors(result.errors)

      return
    }

    onSave(result.data)
  }

  return (
    <DialogShell
      open={open}
      onOpenChange={onOpenChange}
      title='Edit checkout rules'
      description='Applied to every shipping quote shown at checkout.'
      submitLabel='Save changes'
      onSubmit={handleSubmit}
    >
      <Field
        id={`${id}-carrier`}
        label='Default carrier'
        error={errors.defaultCarrier}
        tip='Only enabled carriers are listed. Used first and for free-shipping orders.'
      >
        <Select
          items={carrierItems}
          value={values.defaultCarrier}
          onValueChange={value => {
            if (value) set('defaultCarrier', value)
          }}
        >
          <SelectTrigger id={`${id}-carrier`} className={triggerClassName}>
            <SelectValue placeholder='Select a carrier' />
          </SelectTrigger>
          <SelectContent className='border-input border ring-0'>
            <SelectGroup className='p-1'>
              {enabled.map(carrier => (
                <SelectItem key={carrier.id} value={carrier.id}>
                  {carrier.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
      <Field id={`${id}-fee`} label='Handling fee' error={errors.handlingFee} tip='Added once to each shipment.'>
        <InputGroup className='h-9'>
          <InputGroupAddon>
            <InputGroupText>$</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            id={`${id}-fee`}
            inputMode='decimal'
            value={values.handlingFee}
            onChange={event => set('handlingFee', event.target.value)}
            aria-invalid={!!errors.handlingFee}
          />
        </InputGroup>
      </Field>
      <SwitchRow
        id={`${id}-estimates`}
        label='Show delivery estimates'
        description='Display the arrival window next to each rate.'
        checked={values.showEstimates}
        onCheckedChange={checked => set('showEstimates', checked)}
      />
    </DialogShell>
  )
}

export const CarriersDialog = ({
  open,
  onOpenChange,
  carriers,
  onSave
}: BaseProps & {
  carriers: Carrier[]
  onSave: (carriers: Carrier[]) => void
}) => {
  const id = useId()
  const [values, setValues] = useState(carriers)
  const [error, setError] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!values.some(carrier => carrier.enabled)) {
      setError('Enable at least one carrier.')

      return
    }

    onSave(values)
  }

  return (
    <DialogShell
      open={open}
      onOpenChange={onOpenChange}
      title='Edit carriers'
      description='Choose which carriers appear in checkout quotes.'
      submitLabel='Save changes'
      onSubmit={handleSubmit}
    >
      <div className='space-y-2'>
        {values.map(carrier => (
          <SwitchRow
            key={carrier.id}
            id={`${id}-${carrier.id}`}
            label={carrier.name}
            description={`${carrier.service} · rate x${carrier.multiplier.toFixed(2)}`}
            checked={carrier.enabled}
            onCheckedChange={checked => {
              setError('')
              setValues(current => current.map(item => (item.id === carrier.id ? { ...item, enabled: checked } : item)))
            }}
          />
        ))}
        {error && (
          <p role='alert' className='text-destructive text-xs'>
            {error}
          </p>
        )}
      </div>
    </DialogShell>
  )
}

export const ReturnsDialog = ({
  open,
  onOpenChange,
  policy,
  onSave
}: BaseProps & {
  policy: ReturnPolicy
  onSave: (policy: ReturnPolicy) => void
}) => {
  const id = useId()
  const [values, setValues] = useState(policy)
  const [errors, setErrors] = useState<FieldErrors>({})
  const disabled = !values.returnsEnabled

  const set = <K extends keyof ReturnPolicy>(key: K, value: ReturnPolicy[K]) => {
    setValues(current => ({ ...current, [key]: value }))
    setErrors(current => ({ ...current, [key]: '' }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const result = validate(returnsSchema, values)

    if (!result.data) {
      setErrors(result.errors)

      return
    }

    onSave(result.data)
  }

  return (
    <DialogShell
      open={open}
      onOpenChange={onOpenChange}
      title='Edit return policy'
      description='What customers see on your returns page and receipts.'
      submitLabel='Save changes'
      onSubmit={handleSubmit}
      className='sm:max-w-2xl'
    >
      <SwitchRow
        id={`${id}-enabled`}
        label='Accept returns'
        description='Turn off to mark all items as final sale.'
        checked={values.returnsEnabled}
        onCheckedChange={checked => set('returnsEnabled', checked)}
      />

      <div className='grid gap-3 sm:grid-cols-2'>
        <div className='space-y-3'>
          <div className='grid grid-cols-2 gap-3'>
            <Field id={`${id}-window`} label='Return window' tip='Counted from the delivery date.'>
              <Select
                items={windowItems}
                value={values.returnWindow}
                disabled={disabled}
                onValueChange={value => {
                  if (value) set('returnWindow', value as ReturnPolicy['returnWindow'])
                }}
              >
                <SelectTrigger id={`${id}-window`} className={triggerClassName}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className='border-input border ring-0'>
                  <SelectGroup className='p-1'>
                    {returnWindowOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field
              id={`${id}-restocking`}
              label='Restocking fee'
              error={errors.restockingFee}
              tip='Percentage of the refund kept by the store, 0 to 50.'
            >
              <InputGroup className='h-9'>
                <InputGroupInput
                  id={`${id}-restocking`}
                  inputMode='numeric'
                  disabled={disabled}
                  value={values.restockingFee}
                  onChange={event => set('restockingFee', event.target.value)}
                  aria-invalid={!!errors.restockingFee}
                />
                <InputGroupAddon align='inline-end'>
                  <InputGroupText>%</InputGroupText>
                </InputGroupAddon>
              </InputGroup>
            </Field>
          </div>

          <div className='space-y-1.5'>
            <div className='flex items-center gap-1.5'>
              <Label className='text-sm'>Eligibility</Label>
              <HintTip text='Items must meet every condition you select.' />
            </div>
            <Card className='gap-0 py-0 shadow-none'>
              <CardContent className='p-2.5'>
                {conditionOptions.map(condition => (
                  <div key={condition.key} className='flex items-center gap-2'>
                    <Checkbox
                      id={`${id}-${condition.key}`}
                      checked={values[condition.key]}
                      disabled={disabled}
                      onCheckedChange={checked => set(condition.key, checked === true)}
                    />
                    <Label htmlFor={`${id}-${condition.key}`} className='font-normal'>
                      {condition.label}
                    </Label>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <SwitchRow
            id={`${id}-auto`}
            label='Auto-approve requests'
            description='Skip manual review inside the return window.'
            checked={values.autoApprove}
            disabled={disabled}
            onCheckedChange={checked => set('autoApprove', checked)}
          />
        </div>

        <div className='flex flex-col gap-1.5'>
          <div className='flex items-center gap-1.5'>
            <Label id={`${id}-payer-label`} className='text-sm'>
              Return shipping
            </Label>
            <HintTip text='Who covers the cost of the return label.' />
          </div>
          <RadioGroup
            value={values.labelPayer}
            disabled={disabled}
            onValueChange={value => set('labelPayer', value as ReturnPolicy['labelPayer'])}
            aria-labelledby={`${id}-payer-label`}
            className='flex-1 grid-rows-3 gap-1.5'
          >
            {labelPayerOptions.map(option => (
              <Label
                key={option.value}
                htmlFor={`${id}-payer-${option.value}`}
                className={cn(
                  'has-focus-visible:outline-ring cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 transition-colors has-focus-visible:outline-2',
                  values.labelPayer === option.value ? 'border-primary bg-primary/5' : 'hover:bg-muted/50',
                  disabled && 'cursor-not-allowed opacity-60'
                )}
              >
                <RadioGroupItem id={`${id}-payer-${option.value}`} value={option.value} />
                <span className='space-y-0.5'>
                  <span className='block text-sm leading-tight font-medium'>{option.label}</span>
                  <span className='text-muted-foreground block text-xs leading-4 font-normal'>
                    {option.description}
                  </span>
                </span>
              </Label>
            ))}
          </RadioGroup>
        </div>
      </div>

      <Field id={`${id}-note`} label='Policy note' error={errors.policyNote}>
        <InputGroup>
          <InputGroupTextarea
            id={`${id}-note`}
            rows={2}
            className='min-h-0'
            disabled={disabled}
            value={values.policyNote}
            onChange={event => set('policyNote', event.target.value)}
            aria-invalid={!!errors.policyNote}
          />
          <InputGroupAddon align='block-end'>
            <InputGroupText
              className={cn(
                'ml-auto text-xs tabular-nums',
                values.policyNote.length > policyNoteLimit && 'text-destructive'
              )}
            >
              {values.policyNote.length}/{policyNoteLimit}
            </InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </Field>
    </DialogShell>
  )
}

type DialogState = {
  kind: 'warehouse' | 'zone' | 'profile' | 'carriers' | 'returns'
  id: string | null
  nonce: number
} | null

const EditButton = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <Button type='button' variant='outline' size='sm' aria-label={label} onClick={onClick}>
    <PencilGlyph />
    Edit
  </Button>
)

const FormLayout = () => {
  const [warehouses, setWarehouses] = useState(defaultWarehouses)
  const [zones, setZones] = useState(defaultZones)
  const [carriers, setCarriers] = useState(defaultCarriers)
  const [profile, setProfile] = useState(defaultProfile)
  const [policy, setPolicy] = useState(defaultReturns)
  const [dialog, setDialog] = useState<DialogState>(null)
  const [nonce, setNonce] = useState(0)

  const openDialog = (kind: NonNullable<DialogState>['kind'], id: string | null = null) => {
    setNonce(current => current + 1)
    setDialog({ kind, id, nonce: nonce + 1 })
  }

  const closeDialog = () => setDialog(null)

  const resetAll = () => {
    setWarehouses(defaultWarehouses)
    setZones(defaultZones)
    setCarriers(defaultCarriers)
    setProfile(defaultProfile)
    setPolicy(defaultReturns)
    setDialog(null)
  }

  const saveWarehouse = (warehouse: Warehouse) => {
    setWarehouses(current => {
      const exists = current.some(item => item.id === warehouse.id)
      const next = exists ? current.map(item => (item.id === warehouse.id ? warehouse : item)) : [...current, warehouse]
      const primary = warehouse.primary || !next.some(item => item.primary)

      return next.map(item => ({
        ...item,
        primary: warehouse.primary ? item.id === warehouse.id : item.primary || (primary && item.id === next[0].id)
      }))
    })
    closeDialog()
  }

  const deleteWarehouse = (id: string) => {
    setWarehouses(current => current.filter(item => item.id !== id))
    closeDialog()
  }

  const saveZone = (zone: Zone) => {
    setZones(current =>
      current.some(item => item.id === zone.id)
        ? current.map(item => (item.id === zone.id ? zone : item))
        : [...current, zone]
    )
    closeDialog()
  }

  const deleteZone = (id: string) => {
    setZones(current => current.filter(item => item.id !== id))
    closeDialog()
  }

  const saveCarriers = (next: Carrier[]) => {
    setCarriers(next)
    setProfile(current =>
      next.some(carrier => carrier.enabled && carrier.id === current.defaultCarrier)
        ? current
        : { ...current, defaultCarrier: next.find(carrier => carrier.enabled)?.id ?? '' }
    )
    closeDialog()
  }

  const saveProfile = (next: ShippingProfile) => {
    setProfile(next)
    closeDialog()
  }

  const savePolicy = (next: ReturnPolicy) => {
    setPolicy(next)
    closeDialog()
  }

  const defaultCarrier = carriers.find(carrier => carrier.id === profile.defaultCarrier)
  const enabledCarriers = carriers.filter(carrier => carrier.enabled)
  const payer = labelPayerOptions.find(option => option.value === policy.labelPayer)
  const conditions = conditionOptions.filter(condition => policy[condition.key]).map(condition => condition.label)
  const editingWarehouse = warehouses.find(item => item.id === dialog?.id) ?? null
  const editingZone = zones.find(item => item.id === dialog?.id) ?? null

  return (
    <TooltipProvider>
      <div className='flex flex-col gap-5'>
        <div className='flex flex-wrap items-start justify-between gap-3'>
          <div className='flex flex-col gap-1.5'>
            <h2 className='flex items-center gap-2 text-2xl leading-tight font-semibold'>
              <TruckGlyph className='size-6' />
              Shipping and Fulfillment
            </h2>
            <p className='text-muted-foreground'>Manage warehouses, shipping rates, carriers, and return rules.</p>
          </div>
          <Button type='button' variant='outline' onClick={resetAll}>
            <ResetGlyph />
            Reset to defaults
          </Button>
        </div>

        <div className='flex flex-col gap-4'>
          <FormSection
            title='Shipping Profile'
            icon={<SlidersGlyph />}
            description='Defaults applied to every shipping quote.'
            action={<EditButton label='Edit shipping profile' onClick={() => openDialog('profile')} />}
          >
            <DetailPanel
              title='Cedar & Volt Studio'
              description='Checkout rules for all destinations.'
              badge={
                <Badge variant='secondary'>
                  <CheckCircleGlyph className='size-3' />
                  Live at checkout
                </Badge>
              }
            >
              <DetailRow label='Default carrier' tip='Used first and for free-shipping orders.'>
                {defaultCarrier ? defaultCarrier.name : <span className='text-destructive'>Not selected</span>}
              </DetailRow>
              <DetailRow label='Handling fee' tip='Added once to each shipment.'>
                {formatMoney(profile.handlingFee)}
              </DetailRow>
              <DetailRow label='Delivery estimates' tip='Shows the arrival window next to each rate at checkout.'>
                {profile.showEstimates ? 'Shown next to each rate' : 'Hidden at checkout'}
              </DetailRow>
            </DetailPanel>
          </FormSection>

          <FormSection
            title='Warehouses'
            icon={<StoreGlyph />}
            description={`${warehouses.filter(item => item.active).length} of ${warehouses.length} locations ship orders.`}
            action={
              <Button type='button' variant='outline' size='sm' onClick={() => openDialog('warehouse')}>
                <PlusGlyph />
                Add warehouse
              </Button>
            }
          >
            {warehouses.length === 0 && (
              <DetailPanel title='No warehouses yet' description='Add your first location to start shipping orders.' />
            )}
            {warehouses.map(warehouse => {
              const country = countryOptions.find(option => option.value === warehouse.country)
              const handling = handlingOptions.find(option => option.value === warehouse.handling)

              return (
                <DetailPanel
                  key={warehouse.id}
                  title={warehouse.name}
                  description={warehouse.primary ? 'Primary warehouse' : 'Additional warehouse'}
                  badge={
                    warehouse.primary ? (
                      <Badge>
                        <StarGlyph className='size-3' />
                        Primary
                      </Badge>
                    ) : (
                      <Badge variant={warehouse.active ? 'secondary' : 'outline'}>
                        {warehouse.active ? 'Active' : 'Paused'}
                      </Badge>
                    )
                  }
                  action={
                    <EditButton
                      label={`Edit ${warehouse.name}`}
                      onClick={() => openDialog('warehouse', warehouse.id)}
                    />
                  }
                >
                  <DetailRow label='Address'>
                    <span className='block'>{warehouse.address}</span>
                    <span className='block'>{warehouse.city}</span>
                    <span className='block'>{country?.label}</span>
                  </DetailRow>
                  <DetailRow label='Same-day cut-off' tip='Orders after this time ship the next day.'>
                    <span className='inline-flex items-center gap-1.5'>
                      <ClockGlyph className='text-muted-foreground size-4' />
                      {formatTime(warehouse.cutoff)}
                    </span>
                  </DetailRow>
                  <DetailRow label='Handling time' tip='Time needed to pick, pack and hand over the parcel.'>
                    {handling?.label}
                  </DetailRow>
                </DetailPanel>
              )
            })}
          </FormSection>

          <FormSection
            title='Shipping Zones'
            icon={<GlobeGlyph />}
            description='Flat rates by destination and free shipping.'
            action={
              <Button type='button' variant='outline' size='sm' onClick={() => openDialog('zone')}>
                <PlusGlyph />
                Add zone
              </Button>
            }
          >
            {zones.length === 0 && (
              <DetailPanel title='No shipping zones yet' description='Add a zone to set your first rate.' />
            )}
            {zones.map(zone => (
              <DetailPanel
                key={zone.id}
                title={zone.name}
                description={zone.eta}
                badge={
                  <>
                    {Number(zone.freeOver) > 0 && (
                      <Badge variant='secondary'>
                        <TagGlyph className='size-3' />
                        Free over {formatMoney(zone.freeOver)}
                      </Badge>
                    )}
                    <Badge variant={zone.active ? 'secondary' : 'outline'}>{zone.active ? 'Active' : 'Inactive'}</Badge>
                  </>
                }
                action={<EditButton label={`Edit ${zone.name}`} onClick={() => openDialog('zone', zone.id)} />}
              >
                <DetailRow label='Regions'>{zone.regions}</DetailRow>
                <DetailRow label='Flat rate' tip='Charged once per shipment to this zone before carrier multipliers.'>
                  {formatMoney(zone.rate)}
                </DetailRow>
                <DetailRow label='Free shipping' tip='Orders above this amount ship free with the default carrier.'>
                  {Number(zone.freeOver) > 0 ? `Orders over ${formatMoney(zone.freeOver)}` : 'Not offered'}
                </DetailRow>
              </DetailPanel>
            ))}
          </FormSection>

          <FormSection
            title='Carriers'
            icon={<PackageGlyph />}
            description={`${enabledCarriers.length} of ${carriers.length} carriers appear in checkout quotes.`}
            action={<EditButton label='Edit carriers' onClick={() => openDialog('carriers')} />}
          >
            <DetailPanel title='Available carriers' description='Rate multipliers apply to each zone’s flat rate.'>
              {carriers.map(carrier => (
                <DetailRow key={carrier.id} label={carrier.name} tip={carrier.service}>
                  <span className='flex flex-wrap items-center gap-2'>
                    <Badge variant={carrier.enabled ? 'secondary' : 'outline'}>
                      {carrier.enabled && <TruckGlyph className='size-3' />}
                      {carrier.enabled ? 'Enabled' : 'Disabled'}
                    </Badge>
                    <span className='text-muted-foreground'>Rate x{carrier.multiplier.toFixed(2)}</span>
                  </span>
                </DetailRow>
              ))}
            </DetailPanel>
          </FormSection>

          <FormSection
            title='Return Policy'
            icon={<ReturnGlyph />}
            description='What customers see on your returns page and receipts.'
            action={<EditButton label='Edit return policy' onClick={() => openDialog('returns')} />}
          >
            <DetailPanel
              title='Returns and refunds'
              description={
                policy.returnsEnabled
                  ? `Accepted within ${policy.returnWindow} days of delivery.`
                  : 'All items are final sale.'
              }
              badge={
                <Badge variant={policy.returnsEnabled ? 'secondary' : 'outline'}>
                  <ReturnGlyph className='size-3' />
                  {policy.returnsEnabled ? 'Returns accepted' : 'Final sale'}
                </Badge>
              }
            >
              {policy.returnsEnabled ? (
                <>
                  <DetailRow label='Return window'>{policy.returnWindow} days</DetailRow>
                  <DetailRow label='Restocking fee' tip='Percentage of the refund kept by the store.'>
                    {Number(policy.restockingFee) > 0 ? `${policy.restockingFee}% of the refund` : 'None'}
                  </DetailRow>
                  <DetailRow label='Return shipping' tip={payer?.description}>
                    {payer?.label}
                  </DetailRow>
                  <DetailRow label='Eligibility' tip='Items must meet every listed condition.'>
                    {conditions.length > 0 ? conditions.join(', ') : 'No conditions'}
                  </DetailRow>
                  <DetailRow label='Approval' tip='Automatic approval skips manual review inside the return window.'>
                    {policy.autoApprove ? 'Automatic' : 'Manual review'}
                  </DetailRow>
                  <DetailRow label='Policy note'>{policy.policyNote}</DetailRow>
                </>
              ) : (
                <DetailRow label='Policy note'>Returns are turned off. Turn them on from Edit.</DetailRow>
              )}
            </DetailPanel>
          </FormSection>

          <ProfileDialog
            key={`profile-${dialog?.nonce}`}
            open={dialog?.kind === 'profile'}
            onOpenChange={open => !open && closeDialog()}
            profile={profile}
            carriers={carriers}
            onSave={saveProfile}
          />
          <WarehouseDialog
            key={`warehouse-${dialog?.nonce}`}
            open={dialog?.kind === 'warehouse'}
            onOpenChange={open => !open && closeDialog()}
            warehouse={dialog?.kind === 'warehouse' ? editingWarehouse : null}
            onSave={saveWarehouse}
            onDelete={deleteWarehouse}
          />
          <ZoneDialog
            key={`zone-${dialog?.nonce}`}
            open={dialog?.kind === 'zone'}
            onOpenChange={open => !open && closeDialog()}
            zone={dialog?.kind === 'zone' ? editingZone : null}
            onSave={saveZone}
            onDelete={deleteZone}
          />
          <CarriersDialog
            key={`carriers-${dialog?.nonce}`}
            open={dialog?.kind === 'carriers'}
            onOpenChange={open => !open && closeDialog()}
            carriers={carriers}
            onSave={saveCarriers}
          />
          <ReturnsDialog
            key={`returns-${dialog?.nonce}`}
            open={dialog?.kind === 'returns'}
            onOpenChange={open => !open && closeDialog()}
            policy={policy}
            onSave={savePolicy}
          />
        </div>
      </div>
    </TooltipProvider>
  )
}

export default FormLayout
