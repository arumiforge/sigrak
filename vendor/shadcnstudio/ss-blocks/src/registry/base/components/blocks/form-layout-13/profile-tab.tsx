'use client'

// React Imports
import { useEffect, useId, useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea
} from '@/components/ui/input-group'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import { FormRow, FormSection } from './form-section'

// Util Imports
import { cn } from '@/lib/utils'

// Data Imports
import {
  availabilityOptions,
  bioLimit,
  fieldIds,
  isUsernameTaken,
  maxSkills,
  pronounOptions,
  skillSuggestions,
  timezoneOptions,
  profileSchema,
  type ProfileErrors,
  type ProfileValues,
  type UpdateProfile
} from './profile-data'

type Props = {
  profile: ProfileValues
  savedUsername: string
  errors: ProfileErrors
  update: UpdateProfile
}

const maxAvatarSize = 2 * 1024 * 1024
const selectTriggerClassName = 'h-9 w-full px-3 data-[size=default]:h-9'
const pronounItems = pronounOptions.map(option => ({ value: option, label: option }))
const timezoneItems = timezoneOptions.map(option => ({ value: option, label: option }))
const availabilityItems = availabilityOptions.map(option => ({ value: option.value, label: option.label }))

const socialFields = [
  { key: 'github', label: 'GitHub', prefix: 'github.com/' },
  { key: 'x', label: 'X', prefix: 'x.com/' },
  { key: 'linkedin', label: 'LinkedIn', prefix: 'linkedin.com/in/' }
] as const

const ProfileTab = ({ profile, savedUsername, errors, update }: Props) => {
  const id = useId()
  const fileInput = useRef<HTMLInputElement>(null)
  const [avatarError, setAvatarError] = useState('')
  const [skillDraft, setSkillDraft] = useState('')
  const [skillError, setSkillError] = useState('')
  const [availability, setAvailability] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle')

  useEffect(() => {
    const value = profile.username.trim()

    if (value === savedUsername || !profileSchema.shape.username.safeParse(value).success) {
      setAvailability('idle')

      return
    }

    setAvailability('checking')
    const timeout = window.setTimeout(() => setAvailability(isUsernameTaken(value) ? 'taken' : 'available'), 600)

    return () => window.clearTimeout(timeout)
  }, [profile.username, savedUsername])

  const replaceAvatar = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    event.target.value = ''
    if (!file) return

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setAvatarError('Use a PNG, JPEG or WebP image.')

      return
    }

    if (file.size > maxAvatarSize) {
      setAvatarError('Image must be 2MB or smaller.')

      return
    }

    if (profile.avatar.startsWith('blob:')) URL.revokeObjectURL(profile.avatar)
    setAvatarError('')
    update('avatar', URL.createObjectURL(file))
  }

  const removeAvatar = () => {
    if (profile.avatar.startsWith('blob:')) URL.revokeObjectURL(profile.avatar)
    setAvatarError('')
    update('avatar', '')
  }

  const addSkill = (value: string) => {
    const skill = value.trim()

    if (!skill) return

    if (profile.skills.some(existing => existing.toLowerCase() === skill.toLowerCase())) {
      setSkillError(`${skill} is already on your list.`)

      return
    }

    if (profile.skills.length >= maxSkills) {
      setSkillError(`You can list up to ${maxSkills} skills.`)

      return
    }

    setSkillError('')
    setSkillDraft('')
    update('skills', [...profile.skills, skill])
  }

  const removeSkill = (skill: string) => {
    setSkillError('')
    update(
      'skills',
      profile.skills.filter(existing => existing !== skill)
    )
  }

  const handleSkillKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      addSkill(skillDraft)
    } else if (event.key === 'Backspace' && !skillDraft && profile.skills.length > 0) {
      removeSkill(profile.skills[profile.skills.length - 1])
    }
  }

  const invalid = (key: keyof ProfileValues) => (errors[key] ? { 'aria-invalid': true } : {})

  const remainingSuggestions = skillSuggestions.filter(
    suggestion => !profile.skills.some(skill => skill.toLowerCase() === suggestion.toLowerCase())
  )

  return (
    <div className='space-y-6'>
      <FormSection title='Public Profile' description='How teammates and the community see you across DevHub.'>
        <FormRow label='Profile Photo' description='Shown on commits, reviews and mentions.' error={avatarError}>
          <div className='space-y-4'>
            <div className='flex flex-wrap items-center gap-4'>
              {profile.avatar ? (
                <Avatar className='size-16'>
                  <AvatarImage src={profile.avatar} alt={`${profile.firstName} ${profile.lastName}`} />
                  <AvatarFallback>
                    <IconPlaceholder
                      lucide='UserIcon'
                      tabler='IconUser'
                      hugeicons='UserIcon'
                      phosphor='UserIcon'
                      remixicon='RiUserLine'
                      className='size-7'
                    />
                  </AvatarFallback>
                </Avatar>
              ) : (
                <span className='bg-muted text-muted-foreground flex size-16 shrink-0 items-center justify-center rounded-full border'>
                  <IconPlaceholder
                    lucide='UserIcon'
                    tabler='IconUser'
                    hugeicons='UserIcon'
                    phosphor='UserIcon'
                    remixicon='RiUserLine'
                    className='size-7'
                  />
                </span>
              )}
              <div className='space-y-2'>
                <div className='flex gap-2'>
                  <Button
                    id={fieldIds.avatar}
                    type='button'
                    variant='outline'
                    size='sm'
                    onClick={() => fileInput.current?.click()}
                  >
                    <IconPlaceholder
                      lucide='UploadIcon'
                      tabler='IconUpload'
                      hugeicons='Upload01Icon'
                      phosphor='UploadSimpleIcon'
                      remixicon='RiUpload2Line'
                      className='size-4'
                    />
                    Replace photo
                  </Button>
                  <Button type='button' variant='ghost' size='sm' disabled={!profile.avatar} onClick={removeAvatar}>
                    Remove
                  </Button>
                </div>
                <p className='text-muted-foreground text-xs'>Square image, PNG, JPEG or WebP up to 2MB.</p>
              </div>
              <input
                ref={fileInput}
                type='file'
                accept='image/png,image/jpeg,image/webp'
                className='sr-only'
                tabIndex={-1}
                aria-label='Upload profile photo'
                onChange={replaceAvatar}
              />
            </div>
          </div>
        </FormRow>

        <FormRow
          label='Name'
          description='Shown on your profile and in reviews.'
          error={errors.firstName ?? errors.lastName}
        >
          <div className='grid gap-3 sm:grid-cols-2'>
            <Input
              id={`${id}-first-name`}
              aria-label='First name'
              autoComplete='given-name'
              placeholder='First name'
              value={profile.firstName}
              onChange={event => update('firstName', event.target.value)}
              className='h-9'
              {...invalid('firstName')}
            />
            <Input
              id={`${id}-last-name`}
              aria-label='Last name'
              autoComplete='family-name'
              placeholder='Last name'
              value={profile.lastName}
              onChange={event => update('lastName', event.target.value)}
              className='h-9'
              {...invalid('lastName')}
            />
          </div>
        </FormRow>

        <FormRow
          label='Username'
          htmlFor={`${id}-username`}
          description='Your unique handle. Used in mentions and profile links.'
          error={errors.username}
        >
          <InputGroup className='h-9'>
            <InputGroupAddon>
              <InputGroupText>devhub.dev/</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput
              id={`${id}-username`}
              autoComplete='username'
              spellCheck={false}
              value={profile.username}
              onChange={event => update('username', event.target.value.toLowerCase())}
              aria-describedby={errors.username ? `${id}-username-error` : `${id}-username-status`}
              {...invalid('username')}
            />
            <InputGroupAddon align='inline-end'>
              {availability === 'checking' && <Spinner className='size-4' />}
              {availability === 'available' && (
                <IconPlaceholder
                  lucide='CircleCheckIcon'
                  tabler='IconCircleCheck'
                  hugeicons='CheckmarkCircle02Icon'
                  phosphor='CheckCircleIcon'
                  remixicon='RiCheckboxCircleLine'
                  className='size-4 text-emerald-600 dark:text-emerald-400'
                />
              )}
              {availability === 'taken' && (
                <IconPlaceholder
                  lucide='XIcon'
                  tabler='IconX'
                  hugeicons='Cancel01Icon'
                  phosphor='XIcon'
                  remixicon='RiCloseLine'
                  className='text-destructive size-4'
                />
              )}
            </InputGroupAddon>
          </InputGroup>
          <p
            id={`${id}-username-status`}
            role='status'
            className={cn(
              'text-xs',
              availability === 'available' && 'text-emerald-600 dark:text-emerald-400',
              availability === 'taken' ? 'text-destructive' : 'text-muted-foreground'
            )}
          >
            {availability === 'checking' && 'Checking availability…'}
            {availability === 'available' && `devhub.dev/${profile.username.trim()} is available.`}
            {availability === 'taken' && `${profile.username.trim()} is already taken. Try another handle.`}
            {availability === 'idle' && !errors.username && 'Lowercase letters, numbers and hyphens.'}
          </p>
        </FormRow>

        <FormRow
          label='Headline'
          htmlFor={fieldIds.headline}
          description='One line under your name.'
          error={errors.headline}
        >
          <Input
            id={fieldIds.headline}
            value={profile.headline}
            onChange={event => update('headline', event.target.value)}
            className='h-9'
            {...invalid('headline')}
          />
        </FormRow>

        <FormRow
          label='Bio'
          htmlFor={fieldIds.bio}
          description='A short intro for your profile page.'
          error={errors.bio}
        >
          <InputGroup>
            <InputGroupTextarea
              id={fieldIds.bio}
              rows={3}
              value={profile.bio}
              onChange={event => update('bio', event.target.value)}
              className='min-h-20 resize-none'
              {...invalid('bio')}
            />
            <InputGroupAddon align='block-end'>
              <InputGroupText
                className={cn('ml-auto text-xs tabular-nums', profile.bio.length > bioLimit && 'text-destructive')}
              >
                {profile.bio.length}/{bioLimit}
              </InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        </FormRow>

        <FormRow label='Pronouns' htmlFor={`${id}-pronouns`}>
          <Select
            items={pronounItems}
            value={profile.pronouns}
            onValueChange={value => {
              if (value) update('pronouns', value as ProfileValues['pronouns'])
            }}
          >
            <SelectTrigger id={`${id}-pronouns`} className={selectTriggerClassName}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className='border-input border ring-0'>
              <SelectGroup className='p-1'>
                {pronounOptions.map(option => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </FormRow>

        <FormRow
          label='Availability'
          htmlFor={`${id}-availability`}
          description='Shown as a status dot on your avatar.'
        >
          <div className='relative'>
            <span
              aria-hidden='true'
              className={cn(
                'pointer-events-none absolute top-1/2 left-3 z-10 size-2.5 -translate-y-1/2 rounded-full',
                availabilityOptions.find(option => option.value === profile.availability)?.dot
              )}
            />
            <Select
              items={availabilityItems}
              value={profile.availability}
              onValueChange={value => {
                if (value) update('availability', value as ProfileValues['availability'])
              }}
            >
              <SelectTrigger id={`${id}-availability`} className={cn(selectTriggerClassName, 'pl-8')}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className='border-input border ring-0'>
                <SelectGroup className='p-1'>
                  {availabilityOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      <span className='flex items-center gap-2'>
                        <span className={cn('size-2.5 shrink-0 rounded-full', option.dot)} />
                        {option.label}
                      </span>
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </FormRow>
      </FormSection>

      <FormSection title='Work & Location' description='Context that helps people reach you at the right time.'>
        <FormRow label='Company' htmlFor={`${id}-company`} error={errors.company}>
          <InputGroup className='h-9'>
            <InputGroupAddon>
              <IconPlaceholder
                lucide='Building2Icon'
                tabler='IconBuilding'
                hugeicons='Building02Icon'
                phosphor='BuildingIcon'
                remixicon='RiBuilding4Line'
                className='size-4'
              />
            </InputGroupAddon>
            <InputGroupInput
              id={`${id}-company`}
              autoComplete='organization'
              value={profile.company}
              onChange={event => update('company', event.target.value)}
              {...invalid('company')}
            />
          </InputGroup>
        </FormRow>

        <FormRow label='Location' htmlFor={`${id}-location`} error={errors.location}>
          <InputGroup className='h-9'>
            <InputGroupAddon>
              <IconPlaceholder
                lucide='MapPinIcon'
                tabler='IconMapPin'
                hugeicons='Location01Icon'
                phosphor='MapPinIcon'
                remixicon='RiMapPinLine'
                className='size-4'
              />
            </InputGroupAddon>
            <InputGroupInput
              id={`${id}-location`}
              value={profile.location}
              onChange={event => update('location', event.target.value)}
              {...invalid('location')}
            />
          </InputGroup>
        </FormRow>

        <FormRow label='Website' htmlFor={fieldIds.website} error={errors.website}>
          <InputGroup className='h-9'>
            <InputGroupAddon>
              <IconPlaceholder
                lucide='GlobeIcon'
                tabler='IconWorld'
                hugeicons='Globe02Icon'
                phosphor='GlobeIcon'
                remixicon='RiGlobalLine'
                className='size-4'
              />
            </InputGroupAddon>
            <InputGroupInput
              id={fieldIds.website}
              type='url'
              inputMode='url'
              placeholder='https://'
              value={profile.website}
              onChange={event => update('website', event.target.value)}
              aria-describedby={errors.website ? `${fieldIds.website}-error` : undefined}
              {...invalid('website')}
            />
          </InputGroup>
        </FormRow>

        <FormRow label='Time Zone' htmlFor={`${id}-timezone`} description='Used for activity timestamps and digests.'>
          <Select
            items={timezoneItems}
            value={profile.timezone}
            onValueChange={value => {
              if (value) update('timezone', value as ProfileValues['timezone'])
            }}
          >
            <SelectTrigger id={`${id}-timezone`} className={selectTriggerClassName}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className='border-input border ring-0'>
              <SelectGroup className='p-1'>
                {timezoneOptions.map(option => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </FormRow>
      </FormSection>

      <FormSection title='Skills & Links' description='Highlight what you build and where people can find you.'>
        <FormRow
          label='Skills'
          htmlFor={fieldIds.skills}
          description={`Add up to ${maxSkills}. Press Enter to add.`}
          error={skillError}
        >
          <div className='space-y-3'>
            <div className='flex gap-2'>
              <Input
                id={fieldIds.skills}
                placeholder='e.g. Accessibility'
                value={skillDraft}
                onChange={event => {
                  setSkillDraft(event.target.value)
                  setSkillError('')
                }}
                onKeyDown={handleSkillKeyDown}
                aria-describedby={skillError ? `${fieldIds.skills}-error` : undefined}
                aria-invalid={skillError ? true : undefined}
                className='h-9'
              />
              <Button type='button' variant='outline' onClick={() => addSkill(skillDraft)} className='h-9'>
                <IconPlaceholder
                  lucide='PlusIcon'
                  tabler='IconPlus'
                  hugeicons='PlusSignIcon'
                  phosphor='PlusIcon'
                  remixicon='RiAddLine'
                  className='size-4'
                />
                Add
              </Button>
            </div>
            <ul aria-label='Your skills' className='flex flex-wrap gap-2'>
              {profile.skills.map(skill => (
                <li key={skill}>
                  <Badge variant='outline' className='h-7 gap-1 pr-1 pl-2.5 text-sm font-normal'>
                    {skill}
                    <button
                      type='button'
                      aria-label={`Remove ${skill}`}
                      onClick={() => removeSkill(skill)}
                      className='hover:bg-foreground/10 focus-visible:outline-ring rounded-full p-1 focus-visible:outline-2'
                    >
                      <IconPlaceholder
                        lucide='XIcon'
                        tabler='IconX'
                        hugeicons='Cancel01Icon'
                        phosphor='XIcon'
                        remixicon='RiCloseLine'
                        className='size-3'
                      />
                    </button>
                  </Badge>
                </li>
              ))}
              {profile.skills.length === 0 && <li className='text-muted-foreground text-sm'>No skills added yet.</li>}
            </ul>
            {remainingSuggestions.length > 0 && profile.skills.length < maxSkills && (
              <div className='flex flex-wrap items-center gap-1.5'>
                <span className='text-muted-foreground text-xs'>Suggested:</span>
                {remainingSuggestions.slice(0, 5).map(suggestion => (
                  <button
                    key={suggestion}
                    type='button'
                    onClick={() => addSkill(suggestion)}
                    className='text-muted-foreground hover:text-foreground hover:bg-muted focus-visible:outline-ring rounded-full border border-dashed px-2 py-0.5 text-xs focus-visible:outline-2'
                  >
                    + {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>
        </FormRow>

        <FormRow label='Social Links' description='Handles only, we build the URLs.'>
          <div className='space-y-3'>
            {socialFields.map(field => (
              <div key={field.key} className='space-y-1'>
                <InputGroup className='h-9'>
                  <InputGroupAddon>
                    <InputGroupText>{field.prefix}</InputGroupText>
                  </InputGroupAddon>
                  <InputGroupInput
                    aria-label={`${field.label} handle`}
                    spellCheck={false}
                    value={profile[field.key]}
                    onChange={event => update(field.key, event.target.value)}
                    {...invalid(field.key)}
                  />
                </InputGroup>
                {errors[field.key] && (
                  <p role='alert' className='text-destructive text-sm'>
                    {field.label}: {errors[field.key]}
                  </p>
                )}
              </div>
            ))}
          </div>
        </FormRow>
      </FormSection>
    </div>
  )
}

export default ProfileTab
