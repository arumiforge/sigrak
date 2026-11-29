'use client'

// React Imports
import { useEffect, useId, useRef, useState } from 'react'
import type { ChangeEvent, ReactNode } from 'react'

// Component Imports
import Logo from '@/components/shadcn-studio/logo'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardTitle } from '@/components/ui/card'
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

const companions = ['Just me', 'With a partner', 'Friends group', 'Family with kids', 'Colleagues']

const alerts = [
  { id: 'price-drops', label: 'Price drop alerts', hint: 'Get notified when flights to your wishlist get cheaper.' },
  { id: 'visa-reminders', label: 'Visa & passport reminders', hint: 'We flag entry rules before you book.' },
  { id: 'itinerary-tips', label: 'Weekly itinerary ideas', hint: 'Handpicked routes based on your style.' }
]

const airportItems = airports.map(value => ({ value, label: value }))

const stepLabels = ['Traveler profile', 'Travel style', 'Budget', 'Wishlist', 'Companions', 'Notifications']

const socialProof = [
  { name: 'Aarav', initials: 'AA', src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png' },
  { name: 'Mia', initials: 'MI', src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png' },
  { name: 'Leo', initials: 'LE', src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-86.png' },
  { name: 'Zoe', initials: 'ZO', src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-92.png' }
]

const RATING = 4.5

const STAR_COUNT = 5

const MAX_PHOTO_SIZE = 5 * 1024 * 1024

const PHOTO_TYPES = ['image/png', 'image/jpeg']

const gradientFill =
  'bg-linear-to-r from-emerald-600 via-cyan-600 to-violet-600 dark:from-emerald-400 dark:via-cyan-400 dark:to-violet-400'

const gradientText = cn(gradientFill, 'bg-clip-text text-transparent')

const optionRow =
  'hover:bg-accent/50 has-aria-checked:border-primary flex cursor-pointer items-center rounded-md border px-3 py-2.5 font-normal'

const panelSpacing = 'space-y-4 [@media(max-height:820px)]:space-y-3'

const cardCompact = '[@media(max-height:820px)]:gap-4! [@media(max-height:820px)]:py-4!'

const toggleItem = (list: string[], item: string) =>
  list.includes(item) ? list.filter(value => value !== item) : [...list, item]

const BackgroundGradient = () => (
  <div aria-hidden className='pointer-events-none absolute inset-0 -z-10'>
    <div className='absolute inset-0 bg-linear-to-b from-sky-950/60 via-transparent to-emerald-950/60 opacity-0 dark:opacity-100' />
    <div className='absolute -top-40 left-1/2 h-120 w-3/4 -translate-x-1/2 rounded-full bg-sky-300/60 blur-3xl dark:bg-sky-500/40' />
    <div className='absolute -bottom-40 -left-32 size-150 rounded-full bg-emerald-300/60 blur-3xl dark:bg-emerald-500/35' />
    <div className='absolute -right-32 -bottom-48 size-160 rounded-full bg-lime-300/60 blur-3xl dark:bg-lime-500/25' />
  </div>
)

type StepState = {
  stepIndex: number
  isDone: boolean
}

type ProgressDotsProps = StepState & {
  onSelect: (index: number) => void
}

const ProgressDots = ({ stepIndex, isDone, onSelect }: ProgressDotsProps) => (
  <div className='flex items-center gap-2' role='group' aria-label='Onboarding steps'>
    {stepLabels.map((label, index) => (
      <button
        key={label}
        type='button'
        aria-label={`Go to step ${index + 1}: ${label}`}
        aria-current={!isDone && index === stepIndex ? 'step' : undefined}
        onClick={() => onSelect(index)}
        className={cn(
          'focus-visible:ring-ring/50 relative h-2 cursor-pointer rounded-full transition-all duration-300 outline-none after:absolute after:-inset-1.5 focus-visible:ring-2',
          !isDone && index === stepIndex ? 'w-8' : 'w-2',
          isDone || index <= stepIndex ? gradientFill : 'bg-muted-foreground/25'
        )}
      />
    ))}
  </div>
)

const StepBadge = ({ stepIndex, isDone }: StepState) => {
  // Vars
  const progress = isDone ? 100 : ((stepIndex + 1) / stepLabels.length) * 100

  // Hooks
  const ringId = useId()

  return (
    <span className='bg-background/80 flex h-11 w-64 items-center gap-2.5 rounded-full border py-1 pr-4 pl-1.5 shadow-sm backdrop-blur'>
      <span className='relative flex size-9 shrink-0 items-center justify-center'>
        <svg viewBox='0 0 36 36' className='absolute inset-0 size-9 -rotate-90' aria-hidden>
          <defs>
            <linearGradient id={ringId} x1='0' y1='0' x2='1' y2='1'>
              <stop offset='0%' stopColor='currentColor' className='text-emerald-600 dark:text-emerald-400' />
              <stop offset='50%' stopColor='currentColor' className='text-cyan-600 dark:text-cyan-400' />
              <stop offset='100%' stopColor='currentColor' className='text-violet-600 dark:text-violet-400' />
            </linearGradient>
          </defs>
          <circle cx='18' cy='18' r='15' fill='none' strokeWidth='3' className='stroke-muted' />
          <circle
            cx='18'
            cy='18'
            r='15'
            fill='none'
            strokeWidth='3'
            strokeLinecap='round'
            stroke={`url(#${ringId})`}
            pathLength={100}
            strokeDasharray={100}
            strokeDashoffset={100 - progress}
            className='transition-all duration-500'
          />
        </svg>
        <span className={cn('text-xs font-semibold tabular-nums', !isDone && gradientText)}>
          {isDone ? (
            <IconPlaceholder
              lucide='CheckIcon'
              tabler='IconCheck'
              hugeicons='Tick02Icon'
              phosphor='CheckIcon'
              remixicon='RiCheckLine'
              className='size-4'
            />
          ) : (
            stepIndex + 1
          )}
        </span>
      </span>
      <span className='min-w-0 flex-1 truncate text-left text-sm font-semibold'>
        {isDone ? 'All set' : stepLabels[stepIndex]}
      </span>
      <span className='text-muted-foreground shrink-0 text-xs tabular-nums'>
        {isDone ? 'Complete' : `${stepIndex + 1} of ${stepLabels.length}`}
      </span>
    </span>
  )
}

const SocialProof = () => (
  <div className='flex items-center gap-3 [@media(max-height:720px)]:hidden'>
    <AvatarGroup>
      {socialProof.map(person => (
        <Avatar key={person.src}>
          <AvatarImage src={person.src} alt={person.name} />
          <AvatarFallback className='text-xs'>{person.initials}</AvatarFallback>
        </Avatar>
      ))}
    </AvatarGroup>
    <div className='flex flex-col'>
      <div className='flex items-center gap-1.5' aria-label={`Rated ${RATING} out of ${STAR_COUNT}`}>
        <div className='flex items-center gap-0.5'>
          {Array.from({ length: STAR_COUNT }, (_, index) => (
            <span key={index} className='relative size-4'>
              <IconPlaceholder
                lucide='StarIcon'
                tabler='IconStar'
                hugeicons='StarIcon'
                phosphor='StarIcon'
                remixicon='RiStarFill'
                className='text-muted-foreground/40 size-4'
              />
              <span
                className='absolute inset-y-0 left-0 overflow-hidden'
                style={{ width: `${Math.min(Math.max(RATING - index, 0), 1) * 100}%` }}
              >
                <IconPlaceholder
                  lucide='StarIcon'
                  tabler='IconStar'
                  hugeicons='StarIcon'
                  phosphor='StarIcon'
                  remixicon='RiStarFill'
                  className='size-4 fill-amber-600 text-amber-600 dark:fill-amber-400 dark:text-amber-400'
                />
              </span>
            </span>
          ))}
        </div>
        <span className='text-sm font-semibold'>{RATING}</span>
      </div>
      <span className='text-muted-foreground text-sm'>Trusted by 12,000+ travelers</span>
    </div>
  </div>
)

type StepPanelProps = {
  active: boolean
  children: ReactNode
}

const StepPanel = ({ active, children }: StepPanelProps) => (
  <div className={cn('col-start-1 row-start-1', panelSpacing, !active && 'invisible')}>{children}</div>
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
      <Avatar key={photoUrl ?? 'no-photo'} className='size-14 border'>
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

const SetupComplete = ({ name, style, budget, wishlistCount, onRestart }: SetupCompleteProps) => (
  <>
    <CardContent className='flex flex-1 flex-col items-center justify-center gap-4 text-center'>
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
      <CardTitle className='text-2xl'>You&apos;re ready to explore, {name.split(' ')[0]}!</CardTitle>
      <CardDescription>
        We saved your {style.toLowerCase()} style, a ${budget.toLocaleString()} budget and {wishlistCount} wishlist{' '}
        {wishlistCount === 1 ? 'destination' : 'destinations'}.
      </CardDescription>
    </CardContent>
    <CardFooter className='justify-end gap-2'>
      <Button variant='ghost' onClick={onRestart}>
        Edit preferences
      </Button>
      <Button onClick={onRestart}>Start planning</Button>
    </CardFooter>
  </>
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
  const isLast = stepIndex === stepLabels.length - 1

  const initials = name
    .split(' ')
    .filter(Boolean)
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const goBack = () => setStepIndex(index => index - 1)

  const goNext = () => (isLast ? setIsDone(true) : setStepIndex(index => index + 1))

  const goToStep = (index: number) => {
    setIsDone(false)
    setStepIndex(index)
  }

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

  return (
    <div className='bg-background relative isolate flex min-h-dvh flex-col overflow-hidden'>
      <BackgroundGradient />

      <header className='flex items-center justify-between px-6 py-4 sm:px-12'>
        <a href='#'>
          <Logo />
        </a>
        <ProgressDots stepIndex={stepIndex} isDone={isDone} onSelect={goToStep} />
      </header>

      <main className='mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center gap-4 px-6 pb-6 sm:px-12'>
        <div className='flex flex-col items-center gap-3 text-center'>
          <StepBadge stepIndex={stepIndex} isDone={isDone} />
          <h1 className='max-w-3xl text-[clamp(1.75rem,min(8vw,5.4vh),3.75rem)] leading-[1.08] font-bold tracking-tight text-balance'>
            Where does your next <span className={gradientText}>trip</span> start?
          </h1>
          <p className='text-muted-foreground max-w-lg text-base [@media(max-height:700px)]:hidden'>
            A few quick questions and your first itinerary is ready.
          </p>
        </div>

        <SocialProof />

        <Card className={cn('bg-card/90 w-full max-w-lg backdrop-blur', cardCompact)}>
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
              <CardContent
                key={stepIndex}
                className='animate-in fade-in slide-in-from-right-4 grid flex-1 duration-300'
              >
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
                    <div className='grid grid-cols-2 gap-2'>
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
              </CardContent>

              <CardFooter className='gap-2'>
                {!isFirst && (
                  <Button variant='outline' onClick={goBack}>
                    <IconPlaceholder
                      lucide='ArrowLeftIcon'
                      tabler='IconArrowLeft'
                      hugeicons='ArrowLeft02Icon'
                      phosphor='ArrowLeftIcon'
                      remixicon='RiArrowLeftLine'
                      className='size-4'
                    />
                    Previous
                  </Button>
                )}
                <div className='ml-auto flex items-center gap-2'>
                  <Button onClick={goNext}>
                    {isLast ? 'Finish setup' : 'Next step'}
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
              </CardFooter>
            </>
          )}
        </Card>
      </main>
    </div>
  )
}

export default OnboardingFeed
