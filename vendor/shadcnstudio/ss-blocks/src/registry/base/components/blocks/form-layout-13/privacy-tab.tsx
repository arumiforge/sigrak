'use client'

// React Imports
import { useId } from 'react'

// Third-party Imports
import { toast } from 'sonner'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { FormRow, FormSection } from './form-section'

// Util Imports
import { cn } from '@/lib/utils'

// Data Imports
import {
  digestOptions,
  emailVisibilityOptions,
  visibilityOptions,
  type ProfileValues,
  type UpdateProfile
} from './profile-data'

type Props = {
  profile: ProfileValues
  update: UpdateProfile
}

const emailItems = emailVisibilityOptions.map(option => ({ value: option.value, label: option.label }))
const digestItems = digestOptions.map(option => ({ value: option.value, label: option.label }))

const displayToggles = [
  {
    key: 'showPrivateContributions',
    label: 'Include private contributions',
    description: 'Counts work from private repositories in your heatmap, without revealing details.'
  },
  {
    key: 'showActivityOverview',
    label: 'Show activity overview',
    description: 'Display streaks and totals at the top of your profile.'
  },
  {
    key: 'showAchievements',
    label: 'Show achievements',
    description: 'Feature badges you have earned, like Pull Shark and Early Adopter.'
  }
] as const

const notificationToggles = [
  { key: 'notifyMentions', label: 'Mentions and replies' },
  { key: 'notifyReviews', label: 'Review requests and approvals' },
  { key: 'notifyReleases', label: 'Releases from pinned repositories' }
] as const

const exportProfileData = () => {
  toast.custom(() => (
    <Alert className='border-green-600 text-green-600 dark:border-green-400 dark:text-green-400 *:[svg]:row-span-1'>
      <IconPlaceholder
        lucide='CheckCheckIcon'
        tabler='IconChecks'
        hugeicons='TickDouble02Icon'
        phosphor='ChecksIcon'
        remixicon='RiCheckDoubleLine'
      />
      <AlertTitle>Profile data exported as JSON successfully!</AlertTitle>
    </Alert>
  ))
}

const PrivacyTab = ({ profile, update }: Props) => {
  const id = useId()

  return (
    <div className='space-y-6'>
      <FormSection title='Profile Visibility' description='Control who can view your profile and contact details.'>
        <FormRow label='Who can see your profile' description='Applies to your profile page and activity.'>
          <RadioGroup
            value={profile.visibility}
            onValueChange={value => update('visibility', value as ProfileValues['visibility'])}
            aria-label='Profile visibility'
            className='gap-2'
          >
            {visibilityOptions.map(option => (
              <label
                key={option.value}
                htmlFor={`${id}-visibility-${option.value}`}
                className={cn(
                  'has-focus-visible:outline-ring flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors has-focus-visible:outline-2',
                  profile.visibility === option.value ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'
                )}
              >
                <RadioGroupItem id={`${id}-visibility-${option.value}`} value={option.value} className='mt-0.5' />
                <span className='space-y-0.5'>
                  <span className='block text-sm font-medium'>{option.label}</span>
                  <span className='text-muted-foreground block text-sm leading-5'>{option.description}</span>
                </span>
              </label>
            ))}
          </RadioGroup>
        </FormRow>

        <FormRow
          label='Email address'
          htmlFor={`${id}-email-visibility`}
          description='Who can see noah.keller@atlaslane.dev.'
        >
          <Select
            items={emailItems}
            value={profile.emailVisibility}
            onValueChange={value => {
              if (value) update('emailVisibility', value as ProfileValues['emailVisibility'])
            }}
          >
            <SelectTrigger id={`${id}-email-visibility`} className='h-9 w-full px-3 data-[size=default]:h-9'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className='border-input border ring-0'>
              <SelectGroup className='p-1'>
                {emailVisibilityOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </FormRow>
      </FormSection>

      <FormSection title='Activity Display' description='Decide what your heatmap and profile highlight.'>
        {displayToggles.map(toggle => (
          <div key={toggle.key} className='flex items-start justify-between gap-4 p-4'>
            <div className='space-y-1'>
              <Label htmlFor={`${id}-${toggle.key}`} className='text-sm leading-tight font-semibold'>
                {toggle.label}
              </Label>
              <p className='text-muted-foreground text-sm leading-5'>{toggle.description}</p>
            </div>
            <Switch
              id={`${id}-${toggle.key}`}
              checked={profile[toggle.key]}
              onCheckedChange={checked => update(toggle.key, checked)}
            />
          </div>
        ))}
      </FormSection>

      <FormSection title='Notifications' description='Choose what reaches your inbox.'>
        <FormRow label='Notify me about' description='Applies to email and in-app alerts.'>
          <div className='space-y-2'>
            {notificationToggles.map(toggle => (
              <div key={toggle.key} className='flex items-center gap-2'>
                <Checkbox
                  id={`${id}-${toggle.key}`}
                  checked={profile[toggle.key]}
                  onCheckedChange={checked => update(toggle.key, checked === true)}
                  className='size-4 rounded-sm'
                />
                <Label htmlFor={`${id}-${toggle.key}`} className='text-sm leading-tight font-normal'>
                  {toggle.label}
                </Label>
              </div>
            ))}
          </div>
        </FormRow>

        <FormRow label='Activity digest' htmlFor={`${id}-digest`} description='A recap of your contributions.'>
          <Select
            items={digestItems}
            value={profile.digest}
            onValueChange={value => {
              if (value) update('digest', value as ProfileValues['digest'])
            }}
          >
            <SelectTrigger id={`${id}-digest`} className='h-9 w-full px-3 data-[size=default]:h-9'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className='border-input border ring-0'>
              <SelectGroup className='p-1'>
                {digestOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </FormRow>
      </FormSection>

      <FormSection title='Your Data' description='Take a copy of your profile settings any time.'>
        <div className='flex flex-wrap items-center justify-between gap-3 p-4'>
          <div className='space-y-1'>
            <p className='text-sm font-semibold'>Export profile data</p>
            <p className='text-muted-foreground text-sm'>Downloads your current settings as a JSON file.</p>
          </div>
          <Button type='button' variant='outline' onClick={exportProfileData}>
            <IconPlaceholder
              lucide='DownloadIcon'
              tabler='IconDownload'
              hugeicons='Download01Icon'
              phosphor='DownloadSimpleIcon'
              remixicon='RiDownload2Line'
              className='size-4'
            />
            Export JSON
          </Button>
        </div>
      </FormSection>
    </div>
  )
}

export default PrivacyTab
