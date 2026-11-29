'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import {
  CheckGlyph,
  ChipInput,
  CloseGlyph,
  OptionRow,
  RadioOption,
  SelectField,
  SettingRow,
  SettingsCard,
  firstValue,
  type TabProps
} from '@/components/shadcn-studio/blocks/form-layout-12/auth-shared'
import { Input } from '@/components/ui/input'
import { RadioGroup } from '@/components/ui/radio-group'
import { Slider } from '@/components/ui/slider'

// Util Imports
import { cn } from '@/lib/utils'

export type UsernameSettings = {
  enabled: boolean
  requirement: 'optional' | 'required'
  minLength: number
  maxLength: number
  allowNumbers: boolean
  allowUnderscore: boolean
  allowDot: boolean
  caseInsensitive: boolean
  reserved: string[]
  signIn: boolean
  changePolicy: string
}

export const defaultUsername: UsernameSettings = {
  enabled: false,
  requirement: 'optional',
  minLength: 3,
  maxLength: 20,
  allowNumbers: true,
  allowUnderscore: true,
  allowDot: true,
  caseInsensitive: true,
  reserved: ['admin', 'support', 'root'],
  signIn: true,
  changePolicy: '30d'
}

const changePolicyOptions = [
  { value: 'anytime', label: 'Anytime' },
  { value: '30d', label: 'Once every 30 days' },
  { value: 'never', label: 'Never' }
]

const requirementOptions = [
  { value: 'optional', label: 'Optional', description: 'Users can add a username later from their profile.' },
  { value: 'required', label: 'Required', description: 'Users must choose a username during sign-up.' }
] as const

const checkUsername = (raw: string, settings: UsernameSettings) => {
  const name = settings.caseInsensitive ? raw.toLowerCase() : raw
  const allowed = `a-zA-Z${settings.allowNumbers ? '0-9' : ''}${settings.allowUnderscore ? '_' : ''}${settings.allowDot ? '.' : ''}`

  return [
    {
      label: `${settings.minLength}–${settings.maxLength} characters`,
      passed: name.length >= settings.minLength && name.length <= settings.maxLength
    },
    { label: 'Only allowed characters', passed: name.length > 0 && new RegExp(`^[${allowed}]+$`).test(name) },
    { label: 'Starts with a letter', passed: /^[a-zA-Z]/.test(name) },
    { label: 'Not a reserved name', passed: name.length > 0 && !settings.reserved.includes(name.toLowerCase()) }
  ]
}

const UsernameTab = ({ value, onChange }: TabProps<UsernameSettings>) => {
  const [sample, setSample] = useState('')
  const off = !value.enabled
  const checks = checkUsername(sample, value)
  const valid = sample.length > 0 && checks.every(check => check.passed)

  return (
    <div className='flex flex-col gap-6'>
      <SettingsCard>
        <SettingRow
          tone='header'
          title='Username'
          icon='user'
          description='Let users pick a unique handle to sign in and appear across your product.'
          checked={value.enabled}
          onCheckedChange={enabled => onChange({ enabled })}
        />
        <SettingRow
          title='Username requirement'
          icon='list'
          description='Decide whether a username is mandatory at sign-up.'
          disabled={off}
        >
          <RadioGroup
            value={value.requirement}
            onValueChange={requirement => onChange({ requirement: requirement as UsernameSettings['requirement'] })}
            disabled={off}
            className='gap-3'
          >
            {requirementOptions.map(option => (
              <RadioOption
                key={option.value}
                id={`username-req-${option.value}`}
                value={option.value}
                label={option.label}
                description={option.description}
                disabled={off}
              />
            ))}
          </RadioGroup>
        </SettingRow>
        <SettingRow
          title='Sign-in with username'
          icon='user'
          description='Allow returning users to sign in using their username.'
          checked={value.signIn}
          onCheckedChange={signIn => onChange({ signIn })}
          disabled={off}
        />
        <SettingRow
          title='Username changes'
          icon='history'
          description='How often users may rename their account.'
          disabled={off}
          control={
            <SelectField
              ariaLabel='Username changes'
              value={value.changePolicy}
              onValueChange={changePolicy => onChange({ changePolicy })}
              options={changePolicyOptions}
              disabled={off}
            />
          }
        />
      </SettingsCard>
      <SettingsCard>
        <SettingRow
          tone='header'
          title='Format rules'
          icon='sliders'
          description='Control the length and characters that make a valid username.'
        />
        <SettingRow title='Length' icon='hash' description='Minimum and maximum characters.' disabled={off}>
          <div className='flex flex-col gap-4'>
            <div className='flex items-center gap-4'>
              <span className={cn('text-muted-foreground w-10 text-sm', off && 'opacity-60')}>Min</span>
              <Slider
                min={2}
                max={12}
                step={1}
                value={[value.minLength]}
                disabled={off}
                aria-label='Minimum username length'
                onValueChange={next => onChange({ minLength: Math.min(firstValue(next), value.maxLength) })}
              />
              <span className={cn('w-8 text-right text-sm font-medium tabular-nums', off && 'opacity-60')}>
                {value.minLength}
              </span>
            </div>
            <div className='flex items-center gap-4'>
              <span className={cn('text-muted-foreground w-10 text-sm', off && 'opacity-60')}>Max</span>
              <Slider
                min={8}
                max={40}
                step={1}
                value={[value.maxLength]}
                disabled={off}
                aria-label='Maximum username length'
                onValueChange={next => onChange({ maxLength: Math.max(firstValue(next), value.minLength) })}
              />
              <span className={cn('w-8 text-right text-sm font-medium tabular-nums', off && 'opacity-60')}>
                {value.maxLength}
              </span>
            </div>
          </div>
        </SettingRow>
        <SettingRow
          title='Allowed characters'
          icon='at'
          description='Letters are always allowed. Enable extra character types below.'
          disabled={off}
        >
          <div className='flex flex-col gap-4'>
            <OptionRow
              id='username-numbers'
              label='Numbers'
              description='Digits 0–9, e.g. alex42.'
              checked={value.allowNumbers}
              disabled={off}
              onCheckedChange={allowNumbers => onChange({ allowNumbers })}
            />
            <OptionRow
              id='username-underscore'
              label='Underscores'
              description='Separate words with an underscore, e.g. alex_dev.'
              checked={value.allowUnderscore}
              disabled={off}
              onCheckedChange={allowUnderscore => onChange({ allowUnderscore })}
            />
            <OptionRow
              id='username-dot'
              label='Dots'
              description='Separate words with a dot, e.g. alex.dev.'
              checked={value.allowDot}
              disabled={off}
              onCheckedChange={allowDot => onChange({ allowDot })}
            />
          </div>
        </SettingRow>
        <SettingRow
          title='Case-insensitive matching'
          icon='sliders'
          hint='When on, Alex and alex resolve to the same account, preventing look-alike usernames.'
          description='Treat Alex and alex as the same username.'
          checked={value.caseInsensitive}
          onCheckedChange={caseInsensitive => onChange({ caseInsensitive })}
          disabled={off}
        />
        <SettingRow
          title='Reserved usernames'
          icon='ban'
          hint='Handles such as admin or support are blocked so users cannot impersonate your team.'
          description='Names that nobody can claim.'
          disabled={off}
        >
          <ChipInput
            label='Reserved names'
            placeholder='billing'
            items={value.reserved}
            disabled={off}
            onChange={reserved => onChange({ reserved })}
            normalize={raw => raw.trim().toLowerCase()}
            validate={name => (/^[a-z0-9_.]+$/.test(name) ? null : 'Use letters, numbers, dots or underscores.')}
          />
        </SettingRow>
      </SettingsCard>
      <SettingsCard>
        <SettingRow
          tone='header'
          title='Test a username'
          icon='shield'
          description='Check a sample against the rules above before you publish them.'
        >
          <div className='flex flex-col gap-3'>
            <Input
              value={sample}
              onChange={event => setSample(event.target.value)}
              placeholder='e.g. alex.morgan'
              aria-label='Sample username'
              aria-invalid={sample.length > 0 && !valid}
              disabled={off}
            />
            <ul className='grid gap-2 sm:grid-cols-2'>
              {checks.map(check => (
                <li
                  key={check.label}
                  className={cn(
                    'flex items-center gap-2 text-sm',
                    sample.length === 0 || off
                      ? 'text-muted-foreground'
                      : check.passed
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-destructive'
                  )}
                >
                  {sample.length > 0 && !check.passed && !off ? (
                    <CloseGlyph className='size-4' />
                  ) : (
                    <CheckGlyph className='size-4' />
                  )}
                  {check.label}
                </li>
              ))}
            </ul>
          </div>
        </SettingRow>
      </SettingsCard>
    </div>
  )
}

export default UsernameTab
