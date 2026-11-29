'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, ReactNode } from 'react'

// Component Imports
import Logo from '@/components/shadcn-studio/logo'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'

// Util Imports
import { cn } from '@/lib/utils'

const travelStyles = [
  'Relaxed escapes',
  'Adventure & outdoors',
  'City & culture',
  'Food & wine trails',
  'Beach & resort',
  'Road trips'
]

const tripFrequencies = ['1–2 a year', '3–5 a year', '6+ a year']

const stayTypes = ['Hotels', 'Boutique stays', 'Rentals', 'Hostels', 'Resorts']

const destinations = [
  'Switzerland',
  'Austria',
  'Germany',
  'Japan',
  'Italy',
  'Iceland',
  'Portugal',
  'Thailand',
  'Mexico',
  'Morocco',
  'New Zealand'
]

const airports = [
  'Zurich (ZRH)',
  'Geneva (GVA)',
  'London Heathrow (LHR)',
  'Paris (CDG)',
  'Frankfurt (FRA)',
  'Amsterdam (AMS)',
  'New York (JFK)',
  'Dubai (DXB)'
]

const airportItems = airports.map(value => ({ value, label: value }))

const companions = ['Just me', 'With a partner', 'Friends group', 'Family with kids', 'Colleagues']

const alerts = [
  { id: 'price-drops', label: 'Price drop alerts', hint: 'Get notified when flights to your wishlist get cheaper.' },
  { id: 'visa-reminders', label: 'Visa & passport reminders', hint: 'We flag entry rules before you book.' },
  { id: 'itinerary-tips', label: 'Weekly itinerary ideas', hint: 'Handpicked routes based on your style.' }
]

const steps = [
  {
    label: 'Profile',
    title: 'Set your traveller profile',
    description: 'Add the details fellow travelers will see.',
    hint: 'Basic traveler details.'
  },
  {
    label: 'Style',
    title: 'How do you like to travel?',
    description: 'Pick the style that fits you best.',
    hint: 'Your travel style.'
  },
  {
    label: 'Budget',
    title: 'What is your budget?',
    description: 'Set a budget per trip and your preferred stays.',
    hint: 'Spend and stays.'
  },
  {
    label: 'Wishlist',
    title: 'Where do you want to go?',
    description: 'Choose the destinations on your wishlist.',
    hint: 'Dream destinations.'
  },
  {
    label: 'Companions',
    title: 'Who is coming along?',
    description: 'Tell us who you usually travel with.',
    hint: 'Your travel crew.'
  },
  {
    label: 'Alerts',
    title: 'Stay in the loop',
    description: 'Choose which alerts you would like to receive.',
    hint: 'Notification preferences.'
  }
]

const MAX_PHOTO_SIZE = 5 * 1024 * 1024

const PHOTO_TYPES = ['image/png', 'image/jpeg']

const optionRow =
  'hover:bg-accent/50 has-aria-checked:border-primary flex cursor-pointer items-center rounded-md border px-3 py-2.5 font-normal'

const panelSpacing = 'space-y-5'

const toggleItem = (list: string[], item: string) =>
  list.includes(item) ? list.filter(value => value !== item) : [...list, item]

type StepPanelProps = {
  active: boolean
  children: ReactNode
}

const StepPanel = ({ active, children }: StepPanelProps) => (
  <div className={cn('col-start-1 row-start-1', panelSpacing, !active && 'invisible max-sm:hidden')}>{children}</div>
)

type ToggleChipProps = {
  selected: boolean
  onClick: () => void
  className: string
  children: ReactNode
}

const ToggleChip = ({ selected, onClick, className, children }: ToggleChipProps) => (
  <button
    type='button'
    aria-pressed={selected}
    onClick={onClick}
    className={cn(
      'border px-3 text-sm transition-colors',
      selected ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-accent',
      className
    )}
  >
    {children}
  </button>
)

type RadioOptionsProps = {
  options: string[]
  value: string
  onValueChange: (value: string) => void
}

const RadioOptions = ({ options, value, onValueChange }: RadioOptionsProps) => (
  <RadioGroup value={value} onValueChange={onValueChange} className='gap-2'>
    {options.map(option => (
      <Label key={option} className={cn(optionRow, 'gap-3')}>
        <RadioGroupItem value={option} />
        {option}
      </Label>
    ))}
  </RadioGroup>
)

type ProfilePhotoProps = {
  photoUrl: string | null
  photoError: string | null
  initials: string
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  onRemove: () => void
}

const ProfilePhoto = ({ photoUrl, photoError, initials, onChange, onRemove }: ProfilePhotoProps) => {
  // Refs
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div className='flex min-w-0 items-center gap-4'>
      <Avatar key={photoUrl ?? 'no-photo'} className='size-16 border border-dashed'>
        {photoUrl && <AvatarImage src={photoUrl} alt='Your profile photo' className='object-cover' />}
        <AvatarFallback className='text-base font-medium'>
          {initials || (
            <IconPlaceholder
              lucide='UserIcon'
              tabler='IconUser'
              hugeicons='User02Icon'
              phosphor='UserIcon'
              remixicon='RiUserLine'
              className='text-muted-foreground size-6'
            />
          )}
        </AvatarFallback>
      </Avatar>
      <div className='min-w-0 space-y-1'>
        <input
          ref={inputRef}
          type='file'
          accept={PHOTO_TYPES.join(',')}
          onChange={onChange}
          className='hidden'
          aria-label='Upload profile photo'
        />
        <div className='flex items-center gap-2'>
          <Button variant='outline' size='sm' onClick={() => inputRef.current?.click()}>
            <IconPlaceholder
              lucide='CameraIcon'
              tabler='IconCamera'
              hugeicons='Camera01Icon'
              phosphor='CameraIcon'
              remixicon='RiCameraLine'
              className='size-4'
            />
            {photoUrl ? 'Change photo' : 'Upload photo'}
          </Button>
          {photoUrl && (
            <Button
              variant='ghost'
              size='sm'
              aria-label='Remove photo'
              onClick={onRemove}
              className='hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/20 text-muted-foreground transition-colors max-sm:size-8 max-sm:px-0'
            >
              <IconPlaceholder
                lucide='XIcon'
                tabler='IconX'
                hugeicons='Cancel01Icon'
                phosphor='XIcon'
                remixicon='RiCloseLine'
                className='size-4 sm:hidden'
              />
              <span className='max-sm:hidden'>Remove</span>
            </Button>
          )}
        </div>
        <p className={cn('text-xs', photoError ? 'text-destructive' : 'text-muted-foreground')}>
          {photoError ?? 'PNG or JPG, up to 5 MB.'}
        </p>
      </div>
    </div>
  )
}

type SetupCompleteProps = {
  name: string
  style: string
  budget: number
  wishlistCount: number
  onRestart: () => void
}

const ContentPanel = ({ children }: { children: ReactNode }) => (
  <main className='flex min-h-0 flex-1 p-3 sm:p-4'>
    <div className='flex min-h-0 flex-1 overflow-y-auto rounded-md border bg-[radial-gradient(color-mix(in_oklab,var(--foreground)18%,transparent)_1px,transparent_1px)] bg-size-[16px_16px] p-4 max-sm:[scrollbar-width:none] sm:p-8 max-sm:[&::-webkit-scrollbar]:hidden'>
      <div className='bg-card m-auto w-full max-w-xl rounded-xl border p-6 shadow-sm sm:p-8'>{children}</div>
    </div>
  </main>
)

const SetupComplete = ({ name, style, budget, wishlistCount, onRestart }: SetupCompleteProps) => (
  <ContentPanel>
    <div className='flex flex-col items-center gap-4 text-center'>
      <span className='bg-primary text-primary-foreground flex size-14 items-center justify-center rounded-full'>
        <IconPlaceholder
          lucide='CheckIcon'
          tabler='IconCheck'
          hugeicons='Tick02Icon'
          phosphor='CheckIcon'
          remixicon='RiCheckLine'
          className='size-7'
        />
      </span>
      <h1 className='text-3xl font-bold tracking-tight'>You&apos;re ready to explore, {name.split(' ')[0]}!</h1>
      <p className='text-muted-foreground max-w-md'>
        We saved your {style.toLowerCase()} style, a ${budget.toLocaleString()} budget and {wishlistCount} wishlist{' '}
        {wishlistCount === 1 ? 'destination' : 'destinations'}.
      </p>
      <div className='flex items-center gap-2'>
        <Button variant='ghost' onClick={onRestart}>
          Edit preferences
        </Button>
        <Button onClick={onRestart}>Start planning</Button>
      </div>
    </div>
  </ContentPanel>
)

const OnboardingFeed = () => {
  // States
  const [stepIndex, setStepIndex] = useState(0)
  const [isDone, setIsDone] = useState(false)

  const [name, setName] = useState('Zalak Bell')
  const [airport, setAirport] = useState('Zurich (ZRH)')
  const [frequency, setFrequency] = useState('3–5 a year')
  const [wantsDeals, setWantsDeals] = useState(true)
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const [photoError, setPhotoError] = useState<string | null>(null)

  const [style, setStyle] = useState('City & culture')
  const [budget, setBudget] = useState(2500)
  const [stays, setStays] = useState<string[]>(['Boutique stays'])
  const [wishlist, setWishlist] = useState<string[]>(['Switzerland', 'Japan'])
  const [companion, setCompanion] = useState('With a partner')
  const [enabledAlerts, setEnabledAlerts] = useState<string[]>(['price-drops'])

  // Vars
  const isFirst = stepIndex === 0
  const isLast = stepIndex === steps.length - 1

  const initials = name
    .split(' ')
    .filter(Boolean)
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const goBack = () => setStepIndex(index => index - 1)

  const goNext = () => (isLast ? setIsDone(true) : setStepIndex(index => index + 1))

  const restart = () => {
    setIsDone(false)
    setStepIndex(0)
  }

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    event.target.value = ''

    if (!file) return

    if (!PHOTO_TYPES.includes(file.type)) {
      setPhotoError('Please choose a PNG or JPG image.')

      return
    }

    if (file.size > MAX_PHOTO_SIZE) {
      setPhotoError('Image must be 5 MB or smaller.')

      return
    }

    setPhotoError(null)
    setPhotoUrl(URL.createObjectURL(file))
  }

  const removePhoto = () => {
    setPhotoUrl(null)
    setPhotoError(null)
  }

  useEffect(() => {
    return () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl)
    }
  }, [photoUrl])

  const progress = isDone ? 100 : ((stepIndex + 1) / steps.length) * 100

  return (
    <div className='bg-muted grid h-dvh grid-rows-[auto_minmax(0,1fr)] overflow-hidden lg:grid-cols-[22rem_1fr] lg:grid-rows-1 xl:grid-cols-[24rem_1fr]'>
      <aside className='flex flex-col p-5 sm:px-12 sm:py-6 lg:p-10'>
        <a href='#'>
          <Logo />
        </a>

        <div className='flex flex-col sm:flex-row sm:items-end sm:justify-between lg:contents'>
          <div className='mt-5 flex items-center gap-5 lg:mt-16 lg:block'>
            <span className='block text-6xl leading-none font-bold tracking-tighter tabular-nums sm:text-7xl lg:text-8xl'>
              {isDone ? (
                <IconPlaceholder
                  lucide='CheckIcon'
                  tabler='IconCheck'
                  hugeicons='Tick02Icon'
                  phosphor='CheckIcon'
                  remixicon='RiCheckLine'
                  className='size-14 sm:size-16 lg:size-20'
                />
              ) : (
                String(stepIndex + 1).padStart(2, '0')
              )}
            </span>
            <div className='min-w-0 lg:mt-6'>
              <p className='truncate text-2xl font-bold tracking-tight sm:text-3xl'>
                {isDone ? 'All set' : steps[stepIndex].label}
              </p>
              <p className='text-muted-foreground mt-1 truncate lg:mt-2'>
                {isDone ? 'Setup complete.' : steps[stepIndex].hint}
              </p>
            </div>
          </div>

          <ol className='mt-5 grid grid-cols-2 gap-x-6 gap-y-3 sm:mt-0 sm:block sm:space-y-3 lg:mt-auto'>
            {steps.map(({ label }, index) =>
              isDone || index !== stepIndex ? (
                <li
                  key={label}
                  className={cn(
                    'flex items-baseline gap-4 text-sm font-medium',
                    (isDone || index < stepIndex) && 'text-muted-foreground/60'
                  )}
                >
                  <span className='text-muted-foreground w-5 text-xs font-semibold tabular-nums'>
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {label}
                </li>
              ) : null
            )}
          </ol>
        </div>
      </aside>

      <div className='flex min-h-0 min-w-0 flex-col p-4 lg:p-6'>
        <div className='bg-card flex min-h-0 flex-1 flex-col rounded-xl border shadow-xs'>
          {isDone ? (
            <SetupComplete
              name={name}
              style={style}
              budget={budget}
              wishlistCount={wishlist.length}
              onRestart={restart}
            />
          ) : (
            <>
              <ContentPanel>
                <div key={stepIndex} className='animate-in fade-in slide-in-from-right-4 duration-300'>
                  <h1 className='text-3xl font-bold tracking-tight text-balance sm:text-4xl'>
                    {steps[stepIndex].title}
                  </h1>
                  <p className='text-muted-foreground mt-2 mb-8'>{steps[stepIndex].description}</p>
                  <div className='grid'>
                    <StepPanel active={stepIndex === 0}>
                      <ProfilePhoto
                        photoUrl={photoUrl}
                        photoError={photoError}
                        initials={initials}
                        onChange={handlePhotoChange}
                        onRemove={removePhoto}
                      />
                      <div className='space-y-2'>
                        <Label htmlFor='traveler-name'>
                          Full name <span className='text-destructive'>*</span>
                        </Label>
                        <Input id='traveler-name' value={name} onChange={event => setName(event.target.value)} />
                      </div>
                      <div className='space-y-2'>
                        <Label htmlFor='home-airport'>Home airport</Label>
                        <Select
                          items={airportItems}
                          value={airport}
                          onValueChange={value => {
                            if (value) setAirport(value)
                          }}
                        >
                          <SelectTrigger id='home-airport' className='w-full'>
                            <IconPlaceholder
                              lucide='PlaneTakeoffIcon'
                              tabler='IconPlaneDeparture'
                              hugeicons='AirplaneTakeOff01Icon'
                              phosphor='AirplaneTakeoffIcon'
                              remixicon='RiFlightTakeoffLine'
                              className='text-muted-foreground size-4'
                            />
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent alignItemWithTrigger={false}>
                            <SelectGroup>
                              {airports.map(option => (
                                <SelectItem key={option} value={option}>
                                  {option}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className='space-y-2'>
                        <Label>How often do you travel?</Label>
                        <div className='grid grid-cols-3 gap-2'>
                          {tripFrequencies.map(option => (
                            <ToggleChip
                              key={option}
                              selected={frequency === option}
                              onClick={() => setFrequency(option)}
                              className='rounded-md py-2'
                            >
                              {option}
                            </ToggleChip>
                          ))}
                        </div>
                      </div>
                      <Label className='text-muted-foreground w-fit font-normal'>
                        <Checkbox checked={wantsDeals} onCheckedChange={checked => setWantsDeals(checked === true)} />
                        Send me fare deals from my home airport.
                      </Label>
                    </StepPanel>

                    <StepPanel active={stepIndex === 1}>
                      <div className='space-y-2'>
                        <Label>Preferred travel style</Label>
                        <RadioOptions options={travelStyles} value={style} onValueChange={setStyle} />
                      </div>
                    </StepPanel>

                    <StepPanel active={stepIndex === 2}>
                      <div className='space-y-4'>
                        <div className='flex items-baseline justify-between'>
                          <Label>Budget per trip</Label>
                          <span className='text-xl font-semibold'>${budget.toLocaleString()}</span>
                        </div>
                        <Slider
                          value={[budget]}
                          min={500}
                          max={10000}
                          step={250}
                          onValueChange={value => setBudget(Array.isArray(value) ? value[0] : value)}
                        />
                        <div className='text-muted-foreground flex justify-between text-xs'>
                          <span>$500</span>
                          <span>$10,000+</span>
                        </div>
                      </div>
                      <div className='space-y-2'>
                        <Label>Preferred stays</Label>
                        <div className='flex flex-wrap gap-2'>
                          {stayTypes.map(option => (
                            <ToggleChip
                              key={option}
                              selected={stays.includes(option)}
                              onClick={() => setStays(current => toggleItem(current, option))}
                              className='rounded-full py-1.5'
                            >
                              {option}
                            </ToggleChip>
                          ))}
                        </div>
                      </div>
                    </StepPanel>

                    <StepPanel active={stepIndex === 3}>
                      <div className='space-y-2'>
                        <Label>Dream destinations</Label>
                        <div className='grid grid-cols-1 gap-2 sm:grid-cols-2'>
                          {destinations.map(option => (
                            <Label key={option} className={cn(optionRow, 'gap-2')}>
                              <Checkbox
                                checked={wishlist.includes(option)}
                                onCheckedChange={() => setWishlist(current => toggleItem(current, option))}
                              />
                              {option}
                            </Label>
                          ))}
                        </div>
                      </div>
                    </StepPanel>

                    <StepPanel active={stepIndex === 4}>
                      <div className='space-y-2'>
                        <Label>Who are you traveling with?</Label>
                        <RadioOptions options={companions} value={companion} onValueChange={setCompanion} />
                      </div>
                    </StepPanel>

                    <StepPanel active={stepIndex === 5}>
                      <div className='space-y-2'>
                        {alerts.map(alert => (
                          <Label
                            key={alert.id}
                            htmlFor={alert.id}
                            className='flex cursor-pointer items-center justify-between gap-4 rounded-md border p-3 font-normal'
                          >
                            <span className='space-y-0.5'>
                              <span className='block text-sm font-medium'>{alert.label}</span>
                              <span className='text-muted-foreground block text-xs'>{alert.hint}</span>
                            </span>
                            <Switch
                              id={alert.id}
                              checked={enabledAlerts.includes(alert.id)}
                              onCheckedChange={() => setEnabledAlerts(current => toggleItem(current, alert.id))}
                            />
                          </Label>
                        ))}
                      </div>
                    </StepPanel>
                  </div>
                </div>
              </ContentPanel>

              <footer className='flex shrink-0 flex-wrap items-center justify-between gap-4 border-t p-4 sm:px-6'>
                <div
                  className='flex items-center gap-4'
                  role='progressbar'
                  aria-valuemin={1}
                  aria-valuemax={steps.length}
                  aria-valuenow={stepIndex + 1}
                  aria-label={`Step ${stepIndex + 1} of ${steps.length}`}
                >
                  <span className='text-muted-foreground text-sm whitespace-nowrap tabular-nums'>
                    Step {stepIndex + 1} of {steps.length}
                  </span>
                  <span className='bg-muted hidden h-1.5 w-32 overflow-hidden rounded-full sm:block'>
                    <span
                      className='bg-primary block h-full rounded-full transition-all duration-500'
                      style={{ width: `${progress}%` }}
                    />
                  </span>
                </div>
                <div className='ml-auto flex items-center gap-2'>
                  <Button variant='outline' onClick={goBack} disabled={isFirst}>
                    Back
                  </Button>
                  <Button onClick={goNext}>
                    {isLast ? 'Finish setup' : 'Continue'}
                    <IconPlaceholder
                      lucide='ArrowRightIcon'
                      tabler='IconArrowRight'
                      hugeicons='ArrowRight02Icon'
                      phosphor='ArrowRightIcon'
                      remixicon='RiArrowRightLine'
                      className='size-4'
                    />
                  </Button>
                </div>
              </footer>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default OnboardingFeed
