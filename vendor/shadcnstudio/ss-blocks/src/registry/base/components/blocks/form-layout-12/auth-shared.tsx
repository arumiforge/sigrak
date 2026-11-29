'use client'

// React Imports
import { useState, type KeyboardEvent, type ReactNode } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

// Util Imports
import { cn } from '@/lib/utils'

export type TabProps<T> = {
  value: T
  onChange: (patch: Partial<T>) => void
}

export const proBadgeClass = 'bg-emerald-600/15 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400'
export const betaBadgeClass = 'bg-amber-600/15 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400'

export const switchClass =
  'data-checked:bg-primary data-[state=checked]:bg-primary data-checked:border-primary data-[state=checked]:border-primary'

export type SelectOption = { value: string; label: string }

export const InfoGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='InfoIcon'
    tabler='IconInfoCircle'
    hugeicons='InformationCircleIcon'
    phosphor='InfoIcon'
    remixicon='RiInformationLine'
    className={className}
  />
)

export const CloseGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='XIcon'
    tabler='IconX'
    hugeicons='Cancel01Icon'
    phosphor='XIcon'
    remixicon='RiCloseLine'
    className={className}
  />
)

export const PlusGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='PlusIcon'
    tabler='IconPlus'
    hugeicons='PlusSignIcon'
    phosphor='PlusIcon'
    remixicon='RiAddLine'
    className={className}
  />
)

export const EyeGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='EyeIcon'
    tabler='IconEye'
    hugeicons='ViewIcon'
    phosphor='EyeIcon'
    remixicon='RiEyeLine'
    className={className}
  />
)

export const EyeOffGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='EyeOffIcon'
    tabler='IconEyeOff'
    hugeicons='ViewOffSlashIcon'
    phosphor='EyeSlashIcon'
    remixicon='RiEyeOffLine'
    className={className}
  />
)

export const CheckGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='CheckIcon'
    tabler='IconCheck'
    hugeicons='Tick02Icon'
    phosphor='CheckIcon'
    remixicon='RiCheckLine'
    className={className}
  />
)

export const ShieldGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='ShieldCheckIcon'
    tabler='IconShieldCheck'
    hugeicons='ShieldIcon'
    phosphor='ShieldCheckIcon'
    remixicon='RiShieldCheckLine'
    className={className}
  />
)

export type RowIconName =
  | 'mail'
  | 'phone'
  | 'user'
  | 'lock'
  | 'key'
  | 'fingerprint'
  | 'globe'
  | 'clock'
  | 'timer'
  | 'ban'
  | 'gauge'
  | 'bell'
  | 'sliders'
  | 'shield'
  | 'alert'
  | 'history'
  | 'trash'
  | 'download'
  | 'at'
  | 'hash'
  | 'list'

export const rowIcons: Record<RowIconName, ReactNode> = {
  mail: (
    <IconPlaceholder
      lucide='MailIcon'
      tabler='IconMail'
      hugeicons='MailIcon'
      phosphor='EnvelopeIcon'
      remixicon='RiMailLine'
      className='size-4'
    />
  ),
  phone: (
    <IconPlaceholder
      lucide='SmartphoneIcon'
      tabler='IconDeviceMobile'
      hugeicons='SmartPhone01Icon'
      phosphor='DeviceMobileCameraIcon'
      remixicon='RiSmartphoneLine'
      className='size-4'
    />
  ),
  user: (
    <IconPlaceholder
      lucide='UserIcon'
      tabler='IconUser'
      hugeicons='User02Icon'
      phosphor='UserIcon'
      remixicon='RiUserLine'
      className='size-4'
    />
  ),
  lock: (
    <IconPlaceholder
      lucide='LockIcon'
      tabler='IconLock'
      hugeicons='SquareLock02Icon'
      phosphor='LockIcon'
      remixicon='RiLockLine'
      className='size-4'
    />
  ),
  key: (
    <IconPlaceholder
      lucide='KeyRoundIcon'
      tabler='IconKey'
      hugeicons='Key01Icon'
      phosphor='KeyIcon'
      remixicon='RiKey2Line'
      className='size-4'
    />
  ),
  fingerprint: (
    <IconPlaceholder
      lucide='FingerprintIcon'
      tabler='IconFingerprint'
      hugeicons='FingerAccessIcon'
      phosphor='FingerprintIcon'
      remixicon='RiFingerprintLine'
      className='size-4'
    />
  ),
  globe: (
    <IconPlaceholder
      lucide='GlobeIcon'
      tabler='IconWorld'
      hugeicons='Globe02Icon'
      phosphor='GlobeIcon'
      remixicon='RiGlobalLine'
      className='size-4'
    />
  ),
  clock: (
    <IconPlaceholder
      lucide='ClockIcon'
      tabler='IconClock'
      hugeicons='Clock01Icon'
      phosphor='ClockIcon'
      remixicon='RiTimeLine'
      className='size-4'
    />
  ),
  timer: (
    <IconPlaceholder
      lucide='TimerIcon'
      tabler='IconStopwatch'
      hugeicons='StopWatchIcon'
      phosphor='TimerIcon'
      remixicon='RiTimerLine'
      className='size-4'
    />
  ),
  ban: (
    <IconPlaceholder
      lucide='BanIcon'
      tabler='IconBan'
      hugeicons='ShieldBanIcon'
      phosphor='ProhibitIcon'
      remixicon='RiProhibitedLine'
      className='size-4'
    />
  ),
  gauge: (
    <IconPlaceholder
      lucide='GaugeIcon'
      tabler='IconAdjustmentsHorizontal'
      hugeicons='DashboardSpeed01Icon'
      phosphor='GaugeIcon'
      remixicon='RiDashboardLine'
      className='size-4'
    />
  ),
  bell: (
    <IconPlaceholder
      lucide='BellIcon'
      tabler='IconBell'
      hugeicons='Notification01Icon'
      phosphor='BellIcon'
      remixicon='RiNotificationLine'
      className='size-4'
    />
  ),
  sliders: (
    <IconPlaceholder
      lucide='SlidersHorizontalIcon'
      tabler='IconAdjustmentsHorizontal'
      hugeicons='SlidersHorizontalIcon'
      phosphor='SlidersHorizontalIcon'
      remixicon='RiEqualizerLine'
      className='size-4'
    />
  ),
  shield: (
    <IconPlaceholder
      lucide='ShieldCheckIcon'
      tabler='IconShieldCheck'
      hugeicons='ShieldIcon'
      phosphor='ShieldCheckIcon'
      remixicon='RiShieldCheckLine'
      className='size-4'
    />
  ),
  alert: (
    <IconPlaceholder
      lucide='ShieldAlertIcon'
      tabler='IconShieldExclamation'
      hugeicons='Alert02Icon'
      phosphor='ShieldWarningIcon'
      remixicon='RiShieldCheckLine'
      className='size-4'
    />
  ),
  history: (
    <IconPlaceholder
      lucide='HistoryIcon'
      tabler='IconHistory'
      hugeicons='Clock01Icon'
      phosphor='ClockCounterClockwiseIcon'
      remixicon='RiHistoryLine'
      className='size-4'
    />
  ),
  trash: (
    <IconPlaceholder
      lucide='Trash2Icon'
      tabler='IconTrash'
      hugeicons='Delete02Icon'
      phosphor='TrashIcon'
      remixicon='RiDeleteBinLine'
      className='size-4'
    />
  ),
  download: (
    <IconPlaceholder
      lucide='DownloadIcon'
      tabler='IconDownload'
      hugeicons='Download01Icon'
      phosphor='DownloadSimpleIcon'
      remixicon='RiDownload2Line'
      className='size-4'
    />
  ),
  at: (
    <IconPlaceholder
      lucide='AtSignIcon'
      tabler='IconAt'
      hugeicons='AtIcon'
      phosphor='AtIcon'
      remixicon='RiAtLine'
      className='size-4'
    />
  ),
  hash: (
    <IconPlaceholder
      lucide='HashIcon'
      tabler='IconHash'
      hugeicons='HashtagIcon'
      phosphor='HashIcon'
      remixicon='RiHashtag'
      className='size-4'
    />
  ),
  list: (
    <IconPlaceholder
      lucide='ListChecksIcon'
      tabler='IconListCheck'
      hugeicons='Task01Icon'
      phosphor='ListBulletsIcon'
      remixicon='RiEqualizerLine'
      className='size-4'
    />
  )
}

export const SettingsCard = ({ children, className }: { children: ReactNode; className?: string }) => (
  <Card className={cn('bg-card gap-0 divide-y overflow-hidden py-0 shadow-none', className)}>{children}</Card>
)

export const HelpTooltip = ({ label, children }: { label: string; children: string }) => (
  <Tooltip>
    <TooltipTrigger
      type='button'
      aria-label={label}
      className='text-muted-foreground hover:text-foreground rounded-full focus-visible:outline-2 focus-visible:outline-offset-2'
    >
      <IconPlaceholder
        lucide='CircleHelpIcon'
        tabler='IconHelpCircle'
        hugeicons='HelpCircleIcon'
        phosphor='QuestionIcon'
        remixicon='RiQuestionLine'
        className='size-4'
      />
    </TooltipTrigger>
    <TooltipContent>{children}</TooltipContent>
  </Tooltip>
)

type SettingRowProps = {
  title: string
  icon?: RowIconName
  description: string
  badge?: { label: string; tone?: 'recommended' | 'beta' }
  pro?: boolean
  hint?: string
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  locked?: boolean
  control?: ReactNode
  tone?: 'header' | 'default'
  children?: ReactNode
}

export const SettingRow = ({
  title,
  icon,
  description,
  badge,
  pro,
  hint,
  checked,
  onCheckedChange,
  disabled,
  locked,
  control,
  tone = 'default',
  children
}: SettingRowProps) => {
  const inactive = disabled || locked

  return (
    <div className={cn('flex flex-col gap-4 p-4 sm:px-6', tone === 'header' && 'bg-muted/50')}>
      <div
        className={cn(
          'flex gap-3 sm:gap-4',
          control && !onCheckedChange
            ? 'flex-col sm:flex-row sm:items-start sm:justify-between'
            : 'items-start justify-between'
        )}
      >
        <div className={cn('flex items-start gap-3', inactive && 'opacity-60')}>
          {icon && (
            <span
              aria-hidden='true'
              className={cn(
                'text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-md border',
                tone === 'header' ? 'bg-background' : 'bg-muted/50'
              )}
            >
              {rowIcons[icon]}
            </span>
          )}
          <div className='flex flex-col gap-1'>
            <div className='flex flex-wrap items-center gap-2'>
              <p className='text-sm leading-none font-medium'>{title}</p>
              {hint && <HelpTooltip label={`About ${title}`}>{hint}</HelpTooltip>}
              {pro && <Badge className={proBadgeClass}>Pro</Badge>}
              {badge && (
                <Badge
                  variant={badge.tone === 'beta' ? 'default' : 'secondary'}
                  className={badge.tone === 'beta' ? betaBadgeClass : undefined}
                >
                  {badge.label}
                </Badge>
              )}
            </div>
            <p className='text-muted-foreground text-sm'>{description}</p>
          </div>
        </div>
        {onCheckedChange && (
          <Switch
            checked={checked}
            onCheckedChange={onCheckedChange}
            disabled={inactive}
            aria-label={title}
            className={cn('mt-0.5 shrink-0', switchClass)}
          />
        )}
        {control && <div className='w-full shrink-0 sm:w-auto'>{control}</div>}
      </div>
      {children}
    </div>
  )
}

export const Callout = ({ title, description }: { title: string; description: string }) => (
  <Card className='border-primary/30 bg-primary/5 flex-row items-start gap-3 border p-3 shadow-none ring-0'>
    <InfoGlyph className='text-primary mt-0.5 size-4 shrink-0' />
    <div className='flex flex-col gap-0.5'>
      <p className='text-sm leading-tight font-medium'>{title}</p>
      <p className='text-muted-foreground text-sm'>{description}</p>
    </div>
  </Card>
)

type OptionRowProps = {
  id: string
  label: string
  description: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
}

export const OptionRow = ({ id, label, description, checked, onCheckedChange, disabled }: OptionRowProps) => (
  <div className='flex items-start justify-between gap-4'>
    <div className={cn('flex flex-col gap-0.5', disabled && 'opacity-60')}>
      <Label htmlFor={id} className='text-sm leading-none font-medium'>
        {label}
      </Label>
      <p className='text-muted-foreground text-sm'>{description}</p>
    </div>
    <Switch
      id={id}
      checked={checked}
      disabled={disabled}
      onCheckedChange={onCheckedChange}
      className={cn('mt-0.5 shrink-0', switchClass)}
    />
  </div>
)

type RadioOptionProps = {
  id: string
  value: string
  label: string
  description: string
  disabled?: boolean
}

export const RadioOption = ({ id, value, label, description, disabled }: RadioOptionProps) => (
  <div className='flex items-start gap-3'>
    <RadioGroupItem
      id={id}
      value={value}
      disabled={disabled}
      className={cn('mt-0.5', disabled && 'cursor-not-allowed opacity-50')}
    />
    <div className={cn('flex flex-col gap-0.5', disabled && 'opacity-60')}>
      <Label htmlFor={id} className='text-sm leading-none font-medium'>
        {label}
      </Label>
      <p className='text-muted-foreground text-sm'>{description}</p>
    </div>
  </div>
)

type SelectFieldProps = {
  value: string
  onValueChange: (value: string) => void
  options: SelectOption[]
  disabled?: boolean
  className?: string
  ariaLabel: string
}

export const SelectField = ({ value, onValueChange, options, disabled, className, ariaLabel }: SelectFieldProps) => (
  <Select
    items={options}
    value={value}
    onValueChange={next => {
      if (next) onValueChange(next)
    }}
    disabled={disabled}
  >
    <SelectTrigger aria-label={ariaLabel} className={cn('h-9! w-full px-3 text-sm sm:w-48', className)}>
      <SelectValue />
    </SelectTrigger>
    <SelectContent alignItemWithTrigger={false} className='bg-popover border-input border ring-0'>
      <SelectGroup className='p-1'>
        {options.map(option => (
          <SelectItem key={option.value} value={option.value} className='min-h-9 rounded-md py-2 pr-8 pl-2 text-sm'>
            {option.label}
          </SelectItem>
        ))}
      </SelectGroup>
    </SelectContent>
  </Select>
)

type ChipInputProps = {
  label: string
  description?: string
  placeholder: string
  items: string[]
  onChange: (items: string[]) => void
  normalize?: (raw: string) => string
  validate?: (value: string, items: string[]) => string | null
  disabled?: boolean
}

export const ChipInput = ({
  label,
  description,
  placeholder,
  items,
  onChange,
  normalize = raw => raw.trim(),
  validate,
  disabled
}: ChipInputProps) => {
  const [draft, setDraft] = useState('')
  const [error, setError] = useState<string | null>(null)

  const addItem = () => {
    const next = normalize(draft)

    if (!next) return

    const message = items.includes(next) ? 'Already added.' : (validate?.(next, items) ?? null)

    if (message) {
      setError(message)

      return
    }

    onChange([...items, next])
    setDraft('')
    setError(null)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      addItem()
    }
  }

  return (
    <div className='flex flex-col gap-2'>
      <div className={cn('flex flex-col gap-0.5', disabled && 'opacity-60')}>
        <Label className='text-sm leading-none font-medium'>{label}</Label>
        {description && <p className='text-muted-foreground text-sm'>{description}</p>}
      </div>
      <div className='flex gap-2'>
        <Input
          value={draft}
          disabled={disabled}
          placeholder={placeholder}
          aria-label={label}
          aria-invalid={Boolean(error)}
          onChange={event => {
            setDraft(event.target.value)
            setError(null)
          }}
          onKeyDown={handleKeyDown}
        />
        <Button type='button' variant='outline' onClick={addItem} disabled={disabled || !draft.trim()}>
          <PlusGlyph className='size-4' />
          Add
        </Button>
      </div>
      {error && <p className='text-destructive text-sm'>{error}</p>}
      {items.length > 0 && (
        <div className={cn('flex flex-wrap gap-2', disabled && 'opacity-60')}>
          {items.map(item => (
            <Badge key={item} variant='secondary' className='h-7 gap-1 pr-1 pl-3 text-sm'>
              {item}
              <button
                type='button'
                disabled={disabled}
                onClick={() => onChange(items.filter(entry => entry !== item))}
                aria-label={`Remove ${item}`}
                className='hover:bg-foreground/10 flex size-5 items-center justify-center rounded-full disabled:pointer-events-none'
              >
                <CloseGlyph className='size-3' />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}

export const firstValue = (value: number | readonly number[]) => (Array.isArray(value) ? value[0] : (value as number))
