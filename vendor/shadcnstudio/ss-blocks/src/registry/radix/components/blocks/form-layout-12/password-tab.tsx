'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import {
  CheckGlyph,
  CloseGlyph,
  EyeGlyph,
  EyeOffGlyph,
  OptionRow,
  SelectField,
  SettingRow,
  SettingsCard,
  firstValue,
  type TabProps
} from '@/components/shadcn-studio/blocks/form-layout-12/auth-shared'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { Slider } from '@/components/ui/slider'

// Util Imports
import { cn } from '@/lib/utils'

export type PasswordSettings = {
  enabled: boolean
  minLength: number
  requireUpper: boolean
  requireLower: boolean
  requireNumber: boolean
  requireSymbol: boolean
  blockBreached: boolean
  blockPersonalInfo: boolean
  expiry: string
  historyCount: string
  allowReset: boolean
}

export const defaultPassword: PasswordSettings = {
  enabled: true,
  minLength: 10,
  requireUpper: true,
  requireLower: true,
  requireNumber: true,
  requireSymbol: false,
  blockBreached: true,
  blockPersonalInfo: false,
  expiry: 'never',
  historyCount: '3',
  allowReset: true
}

const expiryOptions = [
  { value: 'never', label: 'Never expires' },
  { value: '90', label: 'Every 90 days' },
  { value: '180', label: 'Every 180 days' },
  { value: '365', label: 'Every year' }
]

const historyOptions = [
  { value: '0', label: 'Allow reuse' },
  { value: '3', label: 'Last 3 passwords' },
  { value: '5', label: 'Last 5 passwords' },
  { value: '10', label: 'Last 10 passwords' }
]

const strengthLabels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong']

const strengthColors = [
  'bg-destructive',
  'bg-destructive',
  'bg-amber-600 dark:bg-amber-400',
  'bg-emerald-600 dark:bg-emerald-400',
  'bg-emerald-600 dark:bg-emerald-400'
]

const evaluatePassword = (password: string, settings: PasswordSettings) => {
  const rules = [
    { label: `At least ${settings.minLength} characters`, passed: password.length >= settings.minLength },
    ...(settings.requireUpper ? [{ label: 'An uppercase letter', passed: /[A-Z]/.test(password) }] : []),
    ...(settings.requireLower ? [{ label: 'A lowercase letter', passed: /[a-z]/.test(password) }] : []),
    ...(settings.requireNumber ? [{ label: 'A number', passed: /\d/.test(password) }] : []),
    ...(settings.requireSymbol ? [{ label: 'A symbol', passed: /[^A-Za-z0-9]/.test(password) }] : [])
  ]

  const variety = [/[A-Z]/, /[a-z]/, /\d/, /[^A-Za-z0-9]/].filter(pattern => pattern.test(password)).length
  const lengthScore = password.length >= 16 ? 2 : password.length >= settings.minLength ? 1 : 0
  const raw = variety + lengthScore
  const allPassed = rules.every(rule => rule.passed)
  const score = !password ? 0 : allPassed ? (raw >= 5 ? 4 : 3) : Math.min(2, Math.max(1, raw - 1))

  return { rules, score }
}

const PasswordTab = ({ value, onChange }: TabProps<PasswordSettings>) => {
  const [sample, setSample] = useState('')
  const [visible, setVisible] = useState(false)
  const off = !value.enabled
  const { rules, score } = evaluatePassword(sample, value)

  return (
    <div className='flex flex-col gap-6'>
      <SettingsCard>
        <SettingRow
          tone='header'
          title='Password sign-in'
          icon='lock'
          description='Allow users to authenticate with a password alongside other methods.'
          checked={value.enabled}
          onCheckedChange={enabled => onChange({ enabled })}
        />
        <SettingRow
          title='Minimum length'
          icon='hash'
          badge={{ label: 'Recommended: 10+' }}
          description='Longer passwords resist brute-force attacks far better than complex ones.'
          disabled={off}
        >
          <div className='flex items-center gap-4'>
            <Slider
              min={6}
              max={32}
              step={1}
              value={[value.minLength]}
              disabled={off}
              aria-label='Minimum password length'
              onValueChange={next => onChange({ minLength: firstValue(next) })}
            />
            <span className={cn('w-24 text-right text-sm font-medium tabular-nums', off && 'opacity-60')}>
              {value.minLength} characters
            </span>
          </div>
        </SettingRow>
        <SettingRow
          title='Complexity requirements'
          icon='list'
          description='Require specific character types in every password.'
          disabled={off}
        >
          <div className='flex flex-col gap-4'>
            <OptionRow
              id='password-upper'
              label='Uppercase letter'
              description='At least one character from A–Z.'
              checked={value.requireUpper}
              disabled={off}
              onCheckedChange={requireUpper => onChange({ requireUpper })}
            />
            <OptionRow
              id='password-lower'
              label='Lowercase letter'
              description='At least one character from a–z.'
              checked={value.requireLower}
              disabled={off}
              onCheckedChange={requireLower => onChange({ requireLower })}
            />
            <OptionRow
              id='password-number'
              label='Number'
              description='At least one digit from 0–9.'
              checked={value.requireNumber}
              disabled={off}
              onCheckedChange={requireNumber => onChange({ requireNumber })}
            />
            <OptionRow
              id='password-symbol'
              label='Symbol'
              description='At least one special character such as ! or #.'
              checked={value.requireSymbol}
              disabled={off}
              onCheckedChange={requireSymbol => onChange({ requireSymbol })}
            />
          </div>
        </SettingRow>
        <SettingRow
          title='Block breached passwords'
          icon='alert'
          hint='Checks passwords against public breach lists without sending the full password anywhere.'
          badge={{ label: 'Recommended' }}
          description='Reject passwords found in known data breaches using k-anonymity checks.'
          checked={value.blockBreached}
          onCheckedChange={blockBreached => onChange({ blockBreached })}
          disabled={off}
        />
        <SettingRow
          title='Block personal information'
          icon='user'
          description='Reject passwords that contain the user’s name or email address.'
          checked={value.blockPersonalInfo}
          onCheckedChange={blockPersonalInfo => onChange({ blockPersonalInfo })}
          disabled={off}
        />
        <SettingRow
          title='Password expiry'
          icon='clock'
          description='Force users to rotate their password on a schedule.'
          disabled={off}
          control={
            <SelectField
              ariaLabel='Password expiry'
              value={value.expiry}
              onValueChange={expiry => onChange({ expiry })}
              options={expiryOptions}
              disabled={off}
            />
          }
        />
        <SettingRow
          title='Password history'
          icon='history'
          hint='Stops users from cycling back to a password they used recently.'
          pro
          description='Prevent reuse of recent passwords.'
          disabled={off}
          control={
            <SelectField
              ariaLabel='Password history'
              value={value.historyCount}
              onValueChange={historyCount => onChange({ historyCount })}
              options={historyOptions}
              disabled={off}
            />
          }
        />
        <SettingRow
          title='Self-service reset'
          icon='key'
          description='Let users reset a forgotten password by email or phone.'
          checked={value.allowReset}
          onCheckedChange={allowReset => onChange({ allowReset })}
          disabled={off}
        />
      </SettingsCard>
      <SettingsCard>
        <SettingRow
          tone='header'
          title='Test your policy'
          icon='shield'
          description='Type a sample password to see how it scores. Nothing is stored or sent.'
        >
          <div className='flex flex-col gap-4'>
            <InputGroup>
              <InputGroupInput
                type={visible ? 'text' : 'password'}
                value={sample}
                onChange={event => setSample(event.target.value)}
                placeholder='Enter a sample password'
                aria-label='Sample password'
                disabled={off}
                autoComplete='off'
              />
              <InputGroupAddon align='inline-end'>
                <InputGroupButton
                  size='icon-xs'
                  onClick={() => setVisible(previous => !previous)}
                  aria-label={visible ? 'Hide sample password' : 'Show sample password'}
                >
                  {visible ? <EyeOffGlyph className='size-4' /> : <EyeGlyph className='size-4' />}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            <div className='flex flex-col gap-2'>
              <div className='grid grid-cols-4 gap-1.5'>
                {[1, 2, 3, 4].map(step => (
                  <span
                    key={step}
                    className={cn('h-1.5 rounded-full', sample && score >= step ? strengthColors[score] : 'bg-muted')}
                  />
                ))}
              </div>
              <p className='text-muted-foreground text-sm'>
                Strength: <span className='text-foreground font-medium'>{sample ? strengthLabels[score] : '—'}</span>
              </p>
            </div>
            <ul className='grid gap-2 sm:grid-cols-2'>
              {rules.map(rule => (
                <li
                  key={rule.label}
                  className={cn(
                    'flex items-center gap-2 text-sm',
                    !sample
                      ? 'text-muted-foreground'
                      : rule.passed
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-destructive'
                  )}
                >
                  {sample && !rule.passed ? <CloseGlyph className='size-4' /> : <CheckGlyph className='size-4' />}
                  {rule.label}
                </li>
              ))}
            </ul>
          </div>
        </SettingRow>
      </SettingsCard>
    </div>
  )
}

export default PasswordTab
