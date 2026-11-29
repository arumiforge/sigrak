'use client'

// Component Imports
import {
  ChipInput,
  OptionRow,
  SelectField,
  SettingRow,
  SettingsCard,
  firstValue,
  type TabProps
} from '@/components/shadcn-studio/blocks/form-layout-12/auth-shared'
import { Slider } from '@/components/ui/slider'

// Util Imports
import { cn } from '@/lib/utils'

export type PhoneChannel = 'sms' | 'whatsapp' | 'voice'

export type PhoneSettings = {
  enabled: boolean
  signUp: boolean
  requirePhone: boolean
  verifyAtSignUp: boolean
  channels: PhoneChannel[]
  defaultCountry: string
  allowedRegions: string[]
  otpLength: string
  resendCooldown: string
  maxPerHour: number
  signIn: boolean
  restrictChanges: boolean
}

export const defaultPhone: PhoneSettings = {
  enabled: true,
  signUp: true,
  requirePhone: false,
  verifyAtSignUp: true,
  channels: ['sms'],
  defaultCountry: 'US',
  allowedRegions: [],
  otpLength: '6',
  resendCooldown: '30',
  maxPerHour: 10,
  signIn: true,
  restrictChanges: false
}

const channelOptions: { value: PhoneChannel; label: string; description: string }[] = [
  { value: 'sms', label: 'SMS text message', description: 'Universal delivery to any mobile carrier.' },
  { value: 'whatsapp', label: 'WhatsApp', description: 'Lower cost in regions with high WhatsApp adoption.' },
  { value: 'voice', label: 'Voice call', description: 'Read the code aloud as an accessible fallback.' }
]

const countryOptions = [
  { value: 'US', label: 'United States (+1)' },
  { value: 'CA', label: 'Canada (+1)' },
  { value: 'GB', label: 'United Kingdom (+44)' },
  { value: 'DE', label: 'Germany (+49)' },
  { value: 'IN', label: 'India (+91)' },
  { value: 'AU', label: 'Australia (+61)' }
]

const otpLengthOptions = [
  { value: '4', label: '4 digits' },
  { value: '6', label: '6 digits' },
  { value: '8', label: '8 digits' }
]

const cooldownOptions = [
  { value: '15', label: '15 seconds' },
  { value: '30', label: '30 seconds' },
  { value: '60', label: '60 seconds' }
]

const PhoneTab = ({ value, onChange }: TabProps<PhoneSettings>) => {
  const off = !value.enabled

  const toggleChannel = (channel: PhoneChannel, checked: boolean) =>
    onChange({ channels: checked ? [...value.channels, channel] : value.channels.filter(item => item !== channel) })

  return (
    <div className='flex flex-col gap-6'>
      <SettingsCard>
        <SettingRow
          tone='header'
          title='Phone number authentication'
          icon='phone'
          description='Let users register and sign in with a mobile number.'
          checked={value.enabled}
          onCheckedChange={enabled => onChange({ enabled })}
        />
        <SettingRow
          title='Sign-up with phone'
          icon='phone'
          description='Allow users to create accounts with a verified phone number.'
          checked={value.signUp}
          onCheckedChange={signUp => onChange({ signUp })}
          disabled={off}
        />
        <SettingRow
          title='Require phone number'
          icon='hash'
          description='Collect a phone number from every new user during sign-up.'
          checked={value.requirePhone}
          onCheckedChange={requirePhone => onChange({ requirePhone })}
          disabled={off || !value.signUp}
        />
        <SettingRow
          title='Verify at sign-up'
          icon='shield'
          badge={{ label: 'Recommended' }}
          description='Require a one-time code before the phone number is saved.'
          checked={value.verifyAtSignUp}
          onCheckedChange={verifyAtSignUp => onChange({ verifyAtSignUp })}
          disabled={off}
        >
          {!off && value.verifyAtSignUp && (
            <div className='flex flex-col gap-4'>
              <div className='flex flex-col gap-0.5'>
                <p className='text-sm font-medium'>Delivery channels</p>
                <p className='text-muted-foreground text-sm'>Users can pick any channel you enable.</p>
              </div>
              {channelOptions.map(option => (
                <OptionRow
                  key={option.value}
                  id={`phone-channel-${option.value}`}
                  label={option.label}
                  description={option.description}
                  checked={value.channels.includes(option.value)}
                  disabled={value.channels.length === 1 && value.channels.includes(option.value)}
                  onCheckedChange={checked => toggleChannel(option.value, checked)}
                />
              ))}
            </div>
          )}
        </SettingRow>
        <SettingRow
          title='Sign-in with phone'
          icon='phone'
          description='Allow returning users to sign in with a code sent to their phone.'
          checked={value.signIn}
          onCheckedChange={signIn => onChange({ signIn })}
          disabled={off}
        />
        <SettingRow
          title='Restrict phone changes'
          icon='lock'
          description='Prevent users from changing their phone number after sign-up.'
          checked={value.restrictChanges}
          onCheckedChange={restrictChanges => onChange({ restrictChanges })}
          disabled={off}
        />
      </SettingsCard>
      <SettingsCard>
        <SettingRow
          tone='header'
          title='Delivery and limits'
          icon='gauge'
          description='Tune regional defaults and protect against SMS pumping.'
        />
        <SettingRow
          title='Default country'
          icon='globe'
          description='Pre-selected in the phone input on sign-up and sign-in forms.'
          disabled={off}
          control={
            <SelectField
              ariaLabel='Default country'
              value={value.defaultCountry}
              onValueChange={defaultCountry => onChange({ defaultCountry })}
              options={countryOptions}
              disabled={off}
            />
          }
        />
        <SettingRow
          title='Allowed regions'
          icon='globe'
          hint='Restricting regions helps prevent SMS pumping fraud from countries you do not serve.'
          description='Only send codes to these countries. Leave empty to allow every region.'
          disabled={off}
        >
          <ChipInput
            label='Country codes'
            placeholder='US'
            items={value.allowedRegions}
            disabled={off}
            onChange={allowedRegions => onChange({ allowedRegions })}
            normalize={raw => raw.trim().toUpperCase()}
            validate={code => (/^[A-Z]{2}$/.test(code) ? null : 'Use a 2-letter ISO code, e.g. US.')}
          />
        </SettingRow>
        <SettingRow
          title='Code length'
          icon='hash'
          description='Number of digits in each one-time passcode.'
          disabled={off}
          control={
            <SelectField
              ariaLabel='Code length'
              value={value.otpLength}
              onValueChange={otpLength => onChange({ otpLength })}
              options={otpLengthOptions}
              disabled={off}
            />
          }
        />
        <SettingRow
          title='Resend cooldown'
          icon='timer'
          hint='A longer wait discourages users and bots from repeatedly triggering paid messages.'
          description='Minimum wait before a user can request another code.'
          disabled={off}
          control={
            <SelectField
              ariaLabel='Resend cooldown'
              value={value.resendCooldown}
              onValueChange={resendCooldown => onChange({ resendCooldown })}
              options={cooldownOptions}
              disabled={off}
            />
          }
        />
        <SettingRow
          title='Messages per hour'
          icon='gauge'
          hint='Limits how many verification messages a single phone number can receive each hour.'
          description='Cap verification messages per phone number to curb abuse.'
          disabled={off}
        >
          <div className='flex items-center gap-4'>
            <Slider
              min={1}
              max={30}
              step={1}
              value={[value.maxPerHour]}
              disabled={off}
              aria-label='Messages per hour'
              onValueChange={next => onChange({ maxPerHour: firstValue(next) })}
            />
            <span className={cn('w-16 text-right text-sm font-medium tabular-nums', off && 'opacity-60')}>
              {value.maxPerHour} / hr
            </span>
          </div>
        </SettingRow>
      </SettingsCard>
    </div>
  )
}

export default PhoneTab
