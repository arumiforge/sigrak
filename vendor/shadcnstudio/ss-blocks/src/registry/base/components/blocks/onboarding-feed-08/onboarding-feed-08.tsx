'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, ReactNode } from 'react'

// Component Imports
import Logo from '@/components/shadcn-studio/logo'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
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
  { label: 'Profile', title: 'Set your traveler profile', hint: 'Basic traveler details' },
  { label: 'Style', title: 'How do you like to travel?', hint: 'Select only one' },
  { label: 'Budget', title: 'What is your budget?', hint: 'Spend and stays' },
  { label: 'Wishlist', title: 'Where do you want to go?', hint: 'Select all that apply' },
  { label: 'Companions', title: 'Who is coming along?', hint: 'Select only one' },
  { label: 'Alerts', title: 'Stay in the loop', hint: 'Choose your notifications' }
]

const MAX_PHOTO_SIZE = 5 * 1024 * 1024

const PHOTO_TYPES = ['image/png', 'image/jpeg']

const cornerNodes = ['top-0 left-0', 'top-0 right-0', 'bottom-0 left-0', 'right-0 bottom-0']

const optionRow =
  'hover:bg-accent/50 has-aria-checked:border-primary flex cursor-pointer items-center rounded-md border px-3 py-2.5 font-normal'

const panelSpacing = 'space-y-4'

const toggleItem = (list: string[], item: string) =>
  list.includes(item) ? list.filter(value => value !== item) : [...list, item]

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
  <Button
    type='button'
    variant={selected ? 'default' : 'outline'}
    aria-pressed={selected}
    onClick={onClick}
    className={className}
  >
    {children}
  </Button>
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
    <CardContent className='flex flex-1 flex-col items-center justify-center gap-4 py-8 text-center'>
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
      <h1 className='text-2xl font-semibold tracking-tight'>You&apos;re ready to explore, {name.split(' ')[0]}!</h1>
      <p className='text-muted-foreground text-sm'>
        We saved your {style.toLowerCase()} style, a ${budget.toLocaleString()} budget and {wishlistCount} wishlist{' '}
        {wishlistCount === 1 ? 'destination' : 'destinations'}.
      </p>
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

  return (
    <div className='bg-muted relative isolate flex min-h-dvh flex-col overflow-hidden'>
      <div
        aria-hidden
        className='pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[16px_16px]'
      />

      <header className='absolute inset-x-0 top-0 z-10 flex items-center justify-between px-6 py-4 sm:px-12'>
        <a href='#'>
          <Logo />
        </a>
        <Button variant='outline'>Contact support</Button>
      </header>

      <main className='flex min-h-dvh items-center justify-center py-20'>
        <div className='relative px-6 py-8 sm:p-20'>
          <div aria-hidden className='pointer-events-none absolute inset-0 hidden sm:block'>
            <span className='bg-foreground/15 absolute top-0 -left-[100vw] h-px w-[200vw]' />
            <span className='bg-foreground/15 absolute bottom-0 -left-[100vw] h-px w-[200vw]' />
            <span className='bg-foreground/15 absolute -top-[100vh] left-0 h-[200vh] w-px' />
            <span className='bg-foreground/15 absolute -top-[100vh] right-0 h-[200vh] w-px' />
            {cornerNodes.map(position => (
              <span
                key={position}
                className={cn(
                  'bg-background border-foreground/30 absolute flex size-5 items-center justify-center rounded-full border shadow-sm',
                  position,
                  position.includes('left') ? '-translate-x-1/2' : 'translate-x-1/2',
                  position.includes('top') ? '-translate-y-1/2' : 'translate-y-1/2'
                )}
              >
                <span className='bg-foreground/50 size-2 rounded-full' />
              </span>
            ))}
          </div>

          <div className='relative w-[calc(100vw-3rem)] max-w-lg sm:w-[min(32rem,calc(100vw-10rem))]'>
            <Card aria-hidden className='absolute inset-0 -rotate-3 shadow-sm sm:-rotate-6' />
            <Card
              aria-hidden
              className='absolute inset-0 translate-x-1 rotate-2 shadow-sm sm:translate-x-3 sm:rotate-3'
            />

            <Card className='relative shadow-lg'>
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
                  <CardHeader className='gap-4'>
                    <div className='flex items-center justify-between gap-4'>
                      <div
                        className='flex flex-1 items-center gap-2 sm:flex-none'
                        role='group'
                        aria-label='Onboarding steps'
                      >
                        {steps.map(({ label }, index) => (
                          <button
                            key={label}
                            type='button'
                            aria-label={`Go to step ${index + 1}: ${label}`}
                            aria-current={index === stepIndex ? 'step' : undefined}
                            onClick={() => setStepIndex(index)}
                            className={cn(
                              'focus-visible:ring-ring/50 relative h-1 flex-1 cursor-pointer rounded-full transition-colors duration-300 outline-none after:absolute after:inset-x-0 after:-inset-y-2 focus-visible:ring-2 sm:w-9 sm:flex-none',
                              index <= stepIndex ? 'bg-primary' : 'bg-muted'
                            )}
                          />
                        ))}
                      </div>
                      {stepIndex > 0 && (
                        <Button variant='ghost' size='icon-sm' aria-label='Close' onClick={restart}>
                          <IconPlaceholder
                            lucide='XIcon'
                            tabler='IconX'
                            hugeicons='Cancel01Icon'
                            phosphor='XIcon'
                            remixicon='RiCloseLine'
                            className='size-4'
                          />
                        </Button>
                      )}
                    </div>

                    <div
                      key={stepIndex}
                      className='animate-in fade-in slide-in-from-right-4 flex flex-col items-start gap-2 duration-300'
                    >
                      <Badge variant='secondary'>Step {String(stepIndex + 1).padStart(2, '0')}</Badge>
                      <CardTitle className='text-xl'>{steps[stepIndex].title}</CardTitle>
                      <CardDescription>{steps[stepIndex].hint}</CardDescription>
                    </div>
                  </CardHeader>

                  <CardContent key={stepIndex} className='animate-in fade-in slide-in-from-right-4 duration-300'>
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
                                className='w-full px-1 text-xs whitespace-nowrap sm:px-2.5 sm:text-sm'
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
                                className='rounded-full'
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
                    </div>
                  </CardContent>

                  <CardFooter className='justify-end gap-2'>
                    <Button variant='outline' onClick={goBack} disabled={isFirst}>
                      Back
                    </Button>
                    <Button onClick={goNext}>{isLast ? 'Finish setup' : 'Next'}</Button>
                  </CardFooter>
                </>
              )}
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}

export default OnboardingFeed
