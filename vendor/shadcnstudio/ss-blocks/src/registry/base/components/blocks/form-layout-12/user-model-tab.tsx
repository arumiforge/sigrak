'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import {
  ChipInput,
  PlusGlyph,
  SelectField,
  SettingRow,
  SettingsCard,
  switchClass,
  type TabProps
} from '@/components/shadcn-studio/blocks/form-layout-12/auth-shared'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'

// Util Imports
import { cn } from '@/lib/utils'

export type ProfileField = {
  key: string
  label: string
  description: string
  collect: boolean
  required: boolean
}

export type UserModelSettings = {
  fields: ProfileField[]
  customAttributes: string[]
  displayName: string
  allowDeletion: boolean
  allowExport: boolean
}

export const defaultUserModel: UserModelSettings = {
  fields: [
    {
      key: 'firstName',
      label: 'First name',
      description: 'Given name shown in greetings.',
      collect: true,
      required: true
    },
    {
      key: 'lastName',
      label: 'Last name',
      description: 'Family name for invoices and profiles.',
      collect: true,
      required: false
    },
    {
      key: 'avatar',
      label: 'Profile photo',
      description: 'Uploaded image or synced from a social provider.',
      collect: true,
      required: false
    },
    {
      key: 'company',
      label: 'Company',
      description: 'Organisation the user belongs to.',
      collect: false,
      required: false
    },
    {
      key: 'birthday',
      label: 'Date of birth',
      description: 'Useful for age-gated products.',
      collect: false,
      required: false
    },
    {
      key: 'timezone',
      label: 'Time zone',
      description: 'Detected automatically from the browser.',
      collect: false,
      required: false
    }
  ],
  customAttributes: ['plan_tier', 'referral_source'],
  displayName: 'full',
  allowDeletion: true,
  allowExport: true
}

const displayNameOptions = [
  { value: 'full', label: 'First and last name' },
  { value: 'first', label: 'First name only' },
  { value: 'username', label: 'Username' },
  { value: 'email', label: 'Email address' }
]

const UserModelTab = ({ value, onChange }: TabProps<UserModelSettings>) => {
  const [expanded, setExpanded] = useState(false)
  const visibleFields = expanded ? value.fields : value.fields.slice(0, 4)

  const updateField = (key: string, patch: Partial<ProfileField>) =>
    onChange({ fields: value.fields.map(field => (field.key === key ? { ...field, ...patch } : field)) })

  return (
    <div className='flex flex-col gap-6'>
      <SettingsCard>
        <SettingRow
          tone='header'
          title='Profile fields'
          icon='user'
          description='Choose what you collect at sign-up and which fields users must fill in.'
        />
        {visibleFields.map(field => (
          <div
            key={field.key}
            className='flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6'
          >
            <div className='flex min-w-0 flex-col gap-0.5'>
              <p className='text-sm leading-none font-medium'>{field.label}</p>
              <p className='text-muted-foreground text-sm'>{field.description}</p>
            </div>
            <div className='flex shrink-0 items-center gap-3 max-sm:justify-between'>
              <Card
                className={cn(
                  'flex-row items-center gap-2 border px-2.5 py-1.5 shadow-none ring-0 transition-colors',
                  field.collect ? 'bg-muted/40' : 'opacity-50'
                )}
              >
                <Checkbox
                  id={`field-required-${field.key}`}
                  checked={field.required}
                  disabled={!field.collect}
                  onCheckedChange={state => updateField(field.key, { required: state === true })}
                  className={cn(!field.collect && 'cursor-not-allowed disabled:opacity-100')}
                />
                <Label
                  htmlFor={`field-required-${field.key}`}
                  className={cn('text-sm', !field.collect && 'cursor-not-allowed peer-disabled:opacity-100!')}
                >
                  Required
                </Label>
              </Card>
              <Switch
                className={switchClass}
                checked={field.collect}
                aria-label={`Collect ${field.label}`}
                onCheckedChange={collect => updateField(field.key, { collect, required: collect && field.required })}
              />
            </div>
          </div>
        ))}
        {value.fields.length > 4 && (
          <button
            type='button'
            onClick={() => setExpanded(previous => !previous)}
            className='text-muted-foreground hover:text-foreground hover:bg-muted/50 flex w-full items-center justify-center gap-1.5 px-4 py-3 text-sm font-medium transition-colors'
          >
            {!expanded && <PlusGlyph className='size-4' />}
            {expanded ? 'Show fewer fields' : `Show ${value.fields.length - 4} more fields`}
          </button>
        )}
      </SettingsCard>
      <SettingsCard>
        <SettingRow
          tone='header'
          title='Custom attributes'
          icon='sliders'
          hint='Extra key-value data stored on each user, readable in session tokens and webhooks.'
          description='Store extra metadata on every user, available in tokens and webhooks.'
        >
          <ChipInput
            label='Attribute keys'
            placeholder='team_size'
            items={value.customAttributes}
            onChange={customAttributes => onChange({ customAttributes })}
            normalize={raw => raw.trim().toLowerCase().replace(/\s+/g, '_')}
            validate={key =>
              /^[a-z][a-z0-9_]{1,31}$/.test(key) ? null : 'Use 2–32 lowercase letters, numbers or underscores.'
            }
          />
        </SettingRow>
        <SettingRow
          title='Display name'
          icon='at'
          hint='Decides which piece of profile data represents the user across the interface.'
          description='What appears in the UI, emails and audit logs.'
          control={
            <SelectField
              ariaLabel='Display name'
              value={value.displayName}
              onValueChange={displayName => onChange({ displayName })}
              options={displayNameOptions}
            />
          }
        />
        <SettingRow
          title='Allow account deletion'
          icon='trash'
          description='Let users permanently delete their account from settings.'
          checked={value.allowDeletion}
          onCheckedChange={allowDeletion => onChange({ allowDeletion })}
        />
        <SettingRow
          title='Allow data export'
          icon='download'
          description='Let users download a copy of their personal data.'
          checked={value.allowExport}
          onCheckedChange={allowExport => onChange({ allowExport })}
        />
      </SettingsCard>
    </div>
  )
}

export default UserModelTab
