'use client'

// Component Imports
import {
  CheckGlyph,
  ChipInput,
  CloseGlyph,
  RadioOption,
  SelectField,
  SettingRow,
  SettingsCard,
  ShieldGlyph,
  firstValue,
  type TabProps
} from '@/components/shadcn-studio/blocks/form-layout-12/auth-shared'
import { RadioGroup } from '@/components/ui/radio-group'
import { Slider } from '@/components/ui/slider'

// Util Imports
import { cn } from '@/lib/utils'

export type MfaPolicy = 'off' | 'optional' | 'required'

export type ProtectionSettings = {
  botProtection: boolean
  botProvider: string
  lockout: boolean
  maxAttempts: string
  lockoutMinutes: string
  mfa: MfaPolicy
  sessionDays: string
  alertNewDevice: boolean
  rateLimit: number
  blockedIps: string[]
}

export const defaultProtection: ProtectionSettings = {
  botProtection: true,
  botProvider: 'turnstile',
  lockout: true,
  maxAttempts: '5',
  lockoutMinutes: '15',
  mfa: 'optional',
  sessionDays: '7',
  alertNewDevice: true,
  rateLimit: 60,
  blockedIps: []
}

export type SecurityCheck = { label: string; passed: boolean }

const providerOptions = [
  { value: 'turnstile', label: 'Cloudflare Turnstile' },
  { value: 'recaptcha', label: 'Google reCAPTCHA' },
  { value: 'hcaptcha', label: 'hCaptcha' }
]

const attemptOptions = ['3', '5', '10'].map(count => ({ value: count, label: `${count} attempts` }))

const lockoutOptions = [
  { value: '5', label: '5 minutes' },
  { value: '15', label: '15 minutes' },
  { value: '60', label: '1 hour' },
  { value: '1440', label: '24 hours' }
]

const sessionOptions = [
  { value: '1', label: '1 day' },
  { value: '7', label: '7 days' },
  { value: '30', label: '30 days' },
  { value: '90', label: '90 days' }
]

const mfaOptions: { value: MfaPolicy; label: string; description: string }[] = [
  { value: 'off', label: 'Off', description: 'Users sign in with a single factor.' },
  { value: 'optional', label: 'Optional', description: 'Users can enable a second factor from account settings.' },
  { value: 'required', label: 'Required', description: 'Every user must enroll a second factor on next sign-in.' }
]

const ipPattern = /^(\d{1,3}\.){3}\d{1,3}(\/\d{1,2})?$/

const ipIsValid = (ip: string) =>
  ipPattern.test(ip) &&
  ip
    .split('/')[0]
    .split('.')
    .every(part => Number(part) <= 255)

const ProtectionTab = ({ value, onChange, checks }: TabProps<ProtectionSettings> & { checks: SecurityCheck[] }) => {
  const passedCount = checks.filter(check => check.passed).length
  const percent = Math.round((passedCount / checks.length) * 100)

  const tone =
    percent >= 80
      ? 'text-emerald-600 dark:text-emerald-400'
      : percent >= 50
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-destructive'

  const bar =
    percent >= 80
      ? 'bg-emerald-600 dark:bg-emerald-400'
      : percent >= 50
        ? 'bg-amber-600 dark:bg-amber-400'
        : 'bg-destructive'

  return (
    <div className='flex flex-col gap-6'>
      <SettingsCard>
        <SettingRow
          tone='header'
          title='Security posture'
          icon='shield'
          description='A live score based on the settings across every tab.'
          control={
            <div className={cn('flex items-center gap-2 text-sm font-semibold', tone)}>
              <ShieldGlyph className='size-5' />
              {percent}%
            </div>
          }
        >
          <div className='flex flex-col gap-4'>
            <div className='bg-muted h-2 overflow-hidden rounded-full'>
              <div className={cn('h-full rounded-full transition-all', bar)} style={{ width: `${percent}%` }} />
            </div>
            <ul className='grid gap-2 sm:grid-cols-2'>
              {checks.map(check => (
                <li
                  key={check.label}
                  className={cn(
                    'flex items-center gap-2 text-sm',
                    check.passed ? 'text-foreground' : 'text-muted-foreground'
                  )}
                >
                  {check.passed ? (
                    <CheckGlyph className='size-4 text-emerald-600 dark:text-emerald-400' />
                  ) : (
                    <CloseGlyph className='size-4' />
                  )}
                  {check.label}
                </li>
              ))}
            </ul>
          </div>
        </SettingRow>
      </SettingsCard>
      <SettingsCard>
        <SettingRow
          tone='header'
          title='Bot protection'
          icon='alert'
          description='Challenge suspicious sign-up and sign-in attempts before they reach your users.'
          checked={value.botProtection}
          onCheckedChange={botProtection => onChange({ botProtection })}
        />
        <SettingRow
          title='CAPTCHA provider'
          icon='shield'
          description='Invisible challenge shown only when traffic looks automated.'
          disabled={!value.botProtection}
          control={
            <SelectField
              ariaLabel='CAPTCHA provider'
              value={value.botProvider}
              onValueChange={botProvider => onChange({ botProvider })}
              options={providerOptions}
              disabled={!value.botProtection}
            />
          }
        />
        <SettingRow
          title='Rate limit'
          icon='gauge'
          hint='Requests above this rate from one IP address are temporarily rejected.'
          description='Maximum authentication requests per IP address each minute.'
        >
          <div className='flex items-center gap-4'>
            <Slider
              min={10}
              max={200}
              step={10}
              value={[value.rateLimit]}
              aria-label='Requests per minute'
              onValueChange={next => onChange({ rateLimit: firstValue(next) })}
            />
            <span className='w-20 text-right text-sm font-medium tabular-nums'>{value.rateLimit} / min</span>
          </div>
        </SettingRow>
        <SettingRow
          title='Blocked IP addresses'
          icon='ban'
          hint='Accepts single IPv4 addresses or CIDR ranges such as 203.0.113.0/24.'
          description='Reject all authentication traffic from these addresses or CIDR ranges.'
        >
          <ChipInput
            label='IP addresses'
            placeholder='203.0.113.0/24'
            items={value.blockedIps}
            onChange={blockedIps => onChange({ blockedIps })}
            validate={ip => (ipIsValid(ip) ? null : 'Enter a valid IPv4 address or CIDR range.')}
          />
        </SettingRow>
      </SettingsCard>
      <SettingsCard>
        <SettingRow
          tone='header'
          title='Account lockout'
          icon='lock'
          badge={{ label: 'Recommended' }}
          description='Temporarily lock accounts after repeated failed sign-in attempts.'
          checked={value.lockout}
          onCheckedChange={lockout => onChange({ lockout })}
        />
        <SettingRow
          title='Failed attempts before lockout'
          icon='hash'
          description='Counted per account across all sign-in methods.'
          disabled={!value.lockout}
          control={
            <SelectField
              ariaLabel='Failed attempts before lockout'
              value={value.maxAttempts}
              onValueChange={maxAttempts => onChange({ maxAttempts })}
              options={attemptOptions}
              disabled={!value.lockout}
            />
          }
        />
        <SettingRow
          title='Lockout duration'
          icon='timer'
          description='How long the account stays locked before users can retry.'
          disabled={!value.lockout}
          control={
            <SelectField
              ariaLabel='Lockout duration'
              value={value.lockoutMinutes}
              onValueChange={lockoutMinutes => onChange({ lockoutMinutes })}
              options={lockoutOptions}
              disabled={!value.lockout}
            />
          }
        />
      </SettingsCard>
      <SettingsCard>
        <SettingRow
          tone='header'
          title='Multi-factor authentication'
          icon='key'
          description='Add a second step after the primary sign-in method.'
        >
          <RadioGroup value={value.mfa} onValueChange={mfa => onChange({ mfa: mfa as MfaPolicy })} className='gap-3'>
            {mfaOptions.map(option => (
              <RadioOption
                key={option.value}
                id={`mfa-${option.value}`}
                value={option.value}
                label={option.label}
                description={option.description}
              />
            ))}
          </RadioGroup>
        </SettingRow>
        <SettingRow
          title='Session lifetime'
          icon='clock'
          hint='Shorter sessions are safer on shared devices but ask users to sign in more often.'
          description='Users must sign in again after this period.'
          control={
            <SelectField
              ariaLabel='Session lifetime'
              value={value.sessionDays}
              onValueChange={sessionDays => onChange({ sessionDays })}
              options={sessionOptions}
            />
          }
        />
        <SettingRow
          title='New device alerts'
          icon='bell'
          description='Email users when their account is accessed from an unrecognised device.'
          checked={value.alertNewDevice}
          onCheckedChange={alertNewDevice => onChange({ alertNewDevice })}
        />
      </SettingsCard>
    </div>
  )
}

export default ProtectionTab
