'use client'

// Component Imports
import {
  Callout,
  OptionRow,
  RadioOption,
  SelectField,
  SettingRow,
  SettingsCard,
  type TabProps
} from '@/components/shadcn-studio/blocks/form-layout-12/auth-shared'
import { RadioGroup } from '@/components/ui/radio-group'

// Util Imports
import { cn } from '@/lib/utils'

export type PasskeyMode = 'primary' | 'second-factor' | 'both'
export type UserVerification = 'required' | 'preferred' | 'discouraged'

export type PasskeySettings = {
  enabled: boolean
  mode: PasskeyMode
  allowAtSignUp: boolean
  promptAfterSignIn: boolean
  userVerification: UserVerification
  platformAuthenticators: boolean
  securityKeys: boolean
  maxPerUser: string
}

export const defaultPasskeys: PasskeySettings = {
  enabled: true,
  mode: 'both',
  allowAtSignUp: false,
  promptAfterSignIn: true,
  userVerification: 'preferred',
  platformAuthenticators: true,
  securityKeys: true,
  maxPerUser: '5'
}

const modeOptions: { value: PasskeyMode; label: string; description: string }[] = [
  { value: 'primary', label: 'Primary sign-in', description: 'Passkeys replace passwords for enrolled users.' },
  { value: 'second-factor', label: 'Second factor only', description: 'Passkeys confirm identity after a first step.' },
  { value: 'both', label: 'Primary and second factor', description: 'Users choose how they use their passkey.' }
]

const verificationOptions: { value: UserVerification; label: string; description: string }[] = [
  { value: 'required', label: 'Required', description: 'Always ask for biometrics or a device PIN.' },
  { value: 'preferred', label: 'Preferred', description: 'Ask when the device supports it.' },
  { value: 'discouraged', label: 'Discouraged', description: 'Skip verification for the fastest sign-in.' }
]

const maxOptions = ['1', '3', '5', '10'].map(count => ({ value: count, label: `${count} per user` }))

const PasskeysTab = ({ value, onChange }: TabProps<PasskeySettings>) => {
  const off = !value.enabled
  const noAuthenticator = !value.platformAuthenticators && !value.securityKeys

  return (
    <div className='flex flex-col gap-6'>
      <SettingsCard>
        <SettingRow
          tone='header'
          title='Passkeys'
          icon='fingerprint'
          badge={{ label: 'Beta', tone: 'beta' }}
          description='Phishing-resistant sign-in with Face ID, Touch ID, Windows Hello or a security key.'
          checked={value.enabled}
          onCheckedChange={enabled => onChange({ enabled })}
        />
        <SettingRow
          title='How passkeys are used'
          icon='sliders'
          description='Choose where passkeys participate in your sign-in flow.'
          disabled={off}
        >
          <RadioGroup
            value={value.mode}
            onValueChange={mode => onChange({ mode: mode as PasskeyMode })}
            disabled={off}
            className='gap-3'
          >
            {modeOptions.map(option => (
              <RadioOption
                key={option.value}
                id={`passkey-mode-${option.value}`}
                value={option.value}
                label={option.label}
                description={option.description}
                disabled={off}
              />
            ))}
          </RadioGroup>
        </SettingRow>
        <SettingRow
          title='Offer passkey at sign-up'
          icon='key'
          description='Let new users create a passkey instead of choosing a password.'
          checked={value.allowAtSignUp}
          onCheckedChange={allowAtSignUp => onChange({ allowAtSignUp })}
          disabled={off}
        />
        <SettingRow
          title='Prompt after sign-in'
          icon='bell'
          badge={{ label: 'Recommended' }}
          description='Suggest creating a passkey after a successful password or code sign-in.'
          checked={value.promptAfterSignIn}
          onCheckedChange={promptAfterSignIn => onChange({ promptAfterSignIn })}
          disabled={off}
        />
      </SettingsCard>
      <SettingsCard>
        <SettingRow
          tone='header'
          title='Security policy'
          icon='shield'
          badge={{ label: 'Beta', tone: 'beta' }}
          description='Fine-tune which authenticators are accepted and how they are verified.'
        />
        <SettingRow
          title='User verification'
          icon='fingerprint'
          hint='Controls whether the device must confirm the user with a fingerprint, face or PIN.'
          description='Whether the authenticator must confirm the person is present.'
          disabled={off}
        >
          <div className='grid gap-3 sm:grid-cols-3'>
            {verificationOptions.map(option => {
              const selected = value.userVerification === option.value

              return (
                <button
                  key={option.value}
                  type='button'
                  disabled={off}
                  aria-pressed={selected}
                  onClick={() => onChange({ userVerification: option.value })}
                  className={cn(
                    'focus-visible:ring-ring/50 flex flex-col gap-1 rounded-lg border p-3 text-left transition-colors outline-none focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-60',
                    selected ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'
                  )}
                >
                  <span className='text-sm font-medium'>{option.label}</span>
                  <span className='text-muted-foreground text-xs'>{option.description}</span>
                </button>
              )
            })}
          </div>
        </SettingRow>
        <SettingRow
          title='Accepted authenticators'
          icon='list'
          hint='Platform authenticators live on the device; security keys are separate hardware.'
          description='Restrict passkeys to the device types you trust.'
          disabled={off}
        >
          <div className='flex flex-col gap-4'>
            <OptionRow
              id='passkey-platform'
              label='Platform authenticators'
              description='Built-in biometrics on phones and laptops, synced through the OS keychain.'
              checked={value.platformAuthenticators}
              disabled={off}
              onCheckedChange={platformAuthenticators => onChange({ platformAuthenticators })}
            />
            <OptionRow
              id='passkey-security-keys'
              label='Security keys'
              description='Hardware keys such as YubiKey over USB or NFC.'
              checked={value.securityKeys}
              disabled={off}
              onCheckedChange={securityKeys => onChange({ securityKeys })}
            />
            {!off && noAuthenticator && (
              <Callout
                title='No authenticator selected'
                description='Enable at least one authenticator type or users will not be able to register a passkey.'
              />
            )}
          </div>
        </SettingRow>
        <SettingRow
          title='Passkeys per user'
          icon='hash'
          description='Limit how many passkeys a single account can register.'
          disabled={off}
          control={
            <SelectField
              ariaLabel='Passkeys per user'
              value={value.maxPerUser}
              onValueChange={maxPerUser => onChange({ maxPerUser })}
              options={maxOptions}
              disabled={off}
            />
          }
        />
      </SettingsCard>
    </div>
  )
}

export default PasskeysTab
