'use client'

import { useState } from 'react'

import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Field, FieldContent, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'

import SettingsSection from '@/components/shadcn-studio/blocks/account-settings-12/content/settings-section'

const SESSION_DURATION_OPTIONS = [
  { value: '8h', label: '8 hours' },
  { value: '24h', label: '24 hours' },
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' }
]

const Security = () => {
  const [emailPassword, setEmailPassword] = useState(true)
  const [require2fa, setRequire2fa] = useState(false)
  const [googleSso, setGoogleSso] = useState(true)
  const [samlSso, setSamlSso] = useState(false)
  const [securityContactEmail, setSecurityContactEmail] = useState('security@shadcnstudio.com')
  const [sessionDuration, setSessionDuration] = useState('24h')
  const [ipAllowlistEnabled, setIpAllowlistEnabled] = useState(false)
  const [ipAllowlist, setIpAllowlist] = useState('')
  const [restAllowlistEnabled, setRestAllowlistEnabled] = useState(false)
  const [restAllowlist, setRestAllowlist] = useState('')

  return (
    <div className='flex flex-col gap-6'>
      <SettingsSection
        title='Authentication methods'
        description='Require secure authentication methods like 2FA or SAML SSO for everyone in your workspace.'
      >
        <Field orientation='horizontal' className='items-center'>
          <FieldContent>
            <FieldLabel htmlFor='account-settings-12-auth-email-password'>Email and password</FieldLabel>
            <FieldDescription>
              Allow teammates to sign in with an email and password. Turn off to enforce SSO only.
            </FieldDescription>
          </FieldContent>
          <Switch
            id='account-settings-12-auth-email-password'
            checked={emailPassword}
            onCheckedChange={setEmailPassword}
          />
        </Field>

        <Field orientation='horizontal' className='items-center'>
          <FieldContent>
            <FieldLabel htmlFor='account-settings-12-auth-require-2fa'>Require two-factor authentication</FieldLabel>
            <FieldDescription>
              Force every teammate to set up 2FA before they can access the workspace.
            </FieldDescription>
          </FieldContent>
          <Switch id='account-settings-12-auth-require-2fa' checked={require2fa} onCheckedChange={setRequire2fa} />
        </Field>

        <Field orientation='horizontal' className='items-center'>
          <FieldContent>
            <FieldLabel htmlFor='account-settings-12-auth-google-sso'>Google sign-in</FieldLabel>
            <FieldDescription>Let teammates sign in using your Google domain.</FieldDescription>
          </FieldContent>
          <Switch id='account-settings-12-auth-google-sso' checked={googleSso} onCheckedChange={setGoogleSso} />
        </Field>

        <Field orientation='horizontal' className='items-center'>
          <FieldContent>
            <FieldLabel htmlFor='account-settings-12-auth-saml-sso'>SAML SSO</FieldLabel>
            <FieldDescription>Enable your team to log in with your identity provider.</FieldDescription>
          </FieldContent>
          <Switch id='account-settings-12-auth-saml-sso' checked={samlSso} onCheckedChange={setSamlSso} />
        </Field>
      </SettingsSection>

      <SettingsSection
        title='Security contact'
        description="The email address we'll contact if there's a security incident. Use a group alias multiple people can access."
      >
        <div className='flex flex-col gap-2'>
          <Label htmlFor='account-settings-12-security-contact'>Email</Label>
          <Input
            id='account-settings-12-security-contact'
            type='email'
            placeholder='security@example.com'
            value={securityContactEmail}
            onChange={e => setSecurityContactEmail(e.target.value)}
          />
        </div>
      </SettingsSection>

      <SettingsSection
        title='Teammate sessions'
        description='Control how long a signed-in teammate session stays valid before they must log in again.'
      >
        <div className='flex flex-col gap-2'>
          <Label htmlFor='account-settings-12-session-duration'>Session length</Label>
          <Select
            items={SESSION_DURATION_OPTIONS}
            value={sessionDuration}
            onValueChange={value => value && setSessionDuration(value)}
          >
            <SelectTrigger id='account-settings-12-session-duration' className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {SESSION_DURATION_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </SettingsSection>

      <SettingsSection
        title='Workspace access restrictions'
        description='Only allow access to your workspace from specific IP addresses.'
      >
        <Field orientation='horizontal' className='items-center'>
          <FieldContent>
            <FieldLabel htmlFor='account-settings-12-ip-allowlist-enabled'>Enable IP allowlist</FieldLabel>
            <FieldDescription>When enabled, sign-in is blocked from any IP not listed below.</FieldDescription>
          </FieldContent>
          <Switch
            id='account-settings-12-ip-allowlist-enabled'
            checked={ipAllowlistEnabled}
            onCheckedChange={setIpAllowlistEnabled}
          />
        </Field>
        <div className='flex flex-col gap-2'>
          <Label htmlFor='account-settings-12-ip-allowlist'>Allowed IPs</Label>
          <Textarea
            id='account-settings-12-ip-allowlist'
            rows={3}
            disabled={!ipAllowlistEnabled}
            value={ipAllowlist}
            onChange={e => setIpAllowlist(e.target.value)}
            placeholder='Leaving this blank will allow access from any IP address.'
          />
          <p className='text-muted-foreground text-xs'>
            Comma-separated list of IPs and/or ranges. e.g. 192.168.0.1 or 192.168.0.1/25
          </p>
        </div>
      </SettingsSection>

      <SettingsSection
        title='REST API access restrictions'
        description='Only allow REST API requests from specific IP addresses.'
        footer={
          <Button type='button' onClick={() => toast.success('Security settings saved')}>
            Save changes
          </Button>
        }
      >
        <Field orientation='horizontal' className='items-center'>
          <FieldContent>
            <FieldLabel htmlFor='account-settings-12-rest-allowlist-enabled'>Enable REST API IP allowlist</FieldLabel>
            <FieldDescription>When enabled, API requests are blocked from any IP not listed below.</FieldDescription>
          </FieldContent>
          <Switch
            id='account-settings-12-rest-allowlist-enabled'
            checked={restAllowlistEnabled}
            onCheckedChange={setRestAllowlistEnabled}
          />
        </Field>
        <div className='flex flex-col gap-2'>
          <Label htmlFor='account-settings-12-rest-allowlist'>Allowed IPs for REST API</Label>
          <Textarea
            id='account-settings-12-rest-allowlist'
            rows={3}
            disabled={!restAllowlistEnabled}
            value={restAllowlist}
            onChange={e => setRestAllowlist(e.target.value)}
            placeholder='Leaving this blank will allow API access from any IP address.'
          />
        </div>
      </SettingsSection>
    </div>
  )
}

export default Security
