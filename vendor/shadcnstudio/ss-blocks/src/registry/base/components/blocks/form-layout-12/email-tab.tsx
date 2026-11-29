'use client'

// Component Imports
import {
  Callout,
  ChipInput,
  OptionRow,
  SelectField,
  SettingRow,
  SettingsCard,
  type TabProps
} from '@/components/shadcn-studio/blocks/form-layout-12/auth-shared'

export type EmailSettings = {
  signUp: boolean
  requireEmail: boolean
  verifyAtSignUp: boolean
  codeVerification: boolean
  linkVerification: boolean
  restrictChanges: boolean
  blockDisposable: boolean
  allowedDomains: string[]
  signIn: boolean
  signInCode: boolean
  signInLink: boolean
  codeExpiry: string
}

export const defaultEmail: EmailSettings = {
  signUp: true,
  requireEmail: true,
  verifyAtSignUp: true,
  codeVerification: true,
  linkVerification: false,
  restrictChanges: false,
  blockDisposable: true,
  allowedDomains: [],
  signIn: true,
  signInCode: true,
  signInLink: false,
  codeExpiry: '10'
}

const expiryOptions = [
  { value: '5', label: '5 minutes' },
  { value: '10', label: '10 minutes' },
  { value: '30', label: '30 minutes' },
  { value: '60', label: '1 hour' }
]

const domainPattern = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/

const EmailTab = ({ value, onChange, lockRequired }: TabProps<EmailSettings> & { lockRequired: boolean }) => {
  const requireLocked = !value.signUp || lockRequired
  const requireChecked = lockRequired || value.requireEmail

  return (
    <div className='flex flex-col gap-6'>
      <SettingsCard>
        <SettingRow
          tone='header'
          title='Sign-up with email'
          icon='mail'
          description='Allow users to create accounts with a verified email address.'
          checked={value.signUp}
          onCheckedChange={signUp => onChange({ signUp })}
        />
        <SettingRow
          title='Require email address'
          icon='at'
          description='Users must keep one reachable email address on their account.'
          checked={requireChecked}
          onCheckedChange={requireEmail => onChange({ requireEmail })}
          locked={requireLocked}
        >
          {value.signUp && lockRequired && (
            <Callout
              title='Required method'
              description='Email is the only enabled sign-up option, so it remains required.'
            />
          )}
        </SettingRow>
        <SettingRow
          title='Verify at sign-up'
          icon='shield'
          hint='Users must prove they own the address before the account is created.'
          badge={{ label: 'Recommended' }}
          description='Require ownership verification before a new account is created.'
          checked={value.verifyAtSignUp}
          onCheckedChange={verifyAtSignUp => onChange({ verifyAtSignUp })}
          disabled={!value.signUp}
        >
          {value.signUp && value.verifyAtSignUp && (
            <div className='flex flex-col gap-4'>
              <div className='flex flex-col gap-0.5'>
                <p className='text-sm font-medium'>Verification methods</p>
                <p className='text-muted-foreground text-sm'>Choose how users confirm control of an email address.</p>
              </div>
              <OptionRow
                id='email-verify-code'
                label='One-time verification code'
                description='Send a short passcode to the submitted address.'
                checked={value.codeVerification}
                disabled={value.codeVerification && !value.linkVerification}
                onCheckedChange={codeVerification => onChange({ codeVerification })}
              />
              <OptionRow
                id='email-verify-link'
                label='Verification link'
                description='Send a secure link with an expiring session token.'
                checked={value.linkVerification}
                disabled={value.linkVerification && !value.codeVerification}
                onCheckedChange={linkVerification => onChange({ linkVerification })}
              />
              <div className='flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4'>
                <div className='flex flex-col gap-0.5'>
                  <p className='text-sm font-medium'>Code and link expiry</p>
                  <p className='text-muted-foreground text-sm'>Shorter windows reduce phishing exposure.</p>
                </div>
                <SelectField
                  ariaLabel='Verification expiry'
                  value={value.codeExpiry}
                  onValueChange={codeExpiry => onChange({ codeExpiry })}
                  options={expiryOptions}
                />
              </div>
            </div>
          )}
        </SettingRow>
        <SettingRow
          title='Block disposable emails'
          icon='ban'
          hint='Disposable providers issue throwaway inboxes, which are often used for spam and duplicate accounts.'
          description='Reject temporary inbox providers such as Mailinator or 10MinuteMail.'
          checked={value.blockDisposable}
          onCheckedChange={blockDisposable => onChange({ blockDisposable })}
          disabled={!value.signUp}
        />
        <SettingRow
          title='Restrict to company domains'
          icon='globe'
          hint='When set, addresses outside these domains cannot register. Useful for internal tools.'
          pro
          description='Only accept sign-ups from the domains listed below. Leave empty to allow any domain.'
          disabled={!value.signUp}
        >
          <ChipInput
            label='Allowed domains'
            placeholder='acme.com'
            items={value.allowedDomains}
            disabled={!value.signUp}
            onChange={allowedDomains => onChange({ allowedDomains })}
            normalize={raw => raw.trim().toLowerCase().replace(/^@/, '')}
            validate={domain => (domainPattern.test(domain) ? null : 'Enter a valid domain, e.g. acme.com.')}
          />
        </SettingRow>
        <SettingRow
          title='Restrict email changes'
          icon='lock'
          description='Prevent users from changing their email after sign-up.'
          checked={value.restrictChanges}
          onCheckedChange={restrictChanges => onChange({ restrictChanges })}
          disabled={!value.signUp}
        />
      </SettingsCard>
      <SettingsCard>
        <SettingRow
          tone='header'
          title='Sign-in with email'
          icon='mail'
          description='Allow returning users to sign in with their email address.'
          checked={value.signIn}
          onCheckedChange={signIn => onChange({ signIn })}
        />
        <SettingRow
          title='Email verification code'
          icon='hash'
          description='Users can sign in with a one-time code.'
          checked={value.signInCode}
          onCheckedChange={signInCode => onChange({ signInCode })}
          disabled={!value.signIn}
        />
        <SettingRow
          title='Email verification link'
          icon='at'
          description='Users can sign in by opening a magic link.'
          checked={value.signInLink}
          onCheckedChange={signInLink => onChange({ signInLink })}
          disabled={!value.signIn}
        />
      </SettingsCard>
    </div>
  )
}

export default EmailTab
