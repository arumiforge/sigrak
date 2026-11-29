'use client'

import { useState } from 'react'

import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

import SettingsSection from '@/components/shadcn-studio/blocks/account-settings-12/content/settings-section'

const TIMEZONE_OPTIONS = [
  { value: 'utc', label: 'UTC' },
  { value: 'est', label: 'Eastern Time (US)' },
  { value: 'cst', label: 'Central Time (US)' },
  { value: 'pst', label: 'Pacific Time (US)' },
  { value: 'cet', label: 'Central European Time' }
]

const LANGUAGE_OPTIONS = [
  { value: 'en', label: 'English' },
  { value: 'fr', label: 'Français' },
  { value: 'de', label: 'Deutsch' },
  { value: 'es', label: 'Español' }
]

const DATE_FORMAT_OPTIONS = [
  { value: 'mm-dd-yyyy', label: 'MM/DD/YYYY' },
  { value: 'dd-mm-yyyy', label: 'DD/MM/YYYY' },
  { value: 'yyyy-mm-dd', label: 'YYYY-MM-DD' }
]

const General = () => {
  const [name, setName] = useState('shadcnstudio')
  const [customerFacingName, setCustomerFacingName] = useState('')
  const [supportEmail, setSupportEmail] = useState('support@shadcnstudio.com')
  const [timezone, setTimezone] = useState('utc')
  const [language, setLanguage] = useState('fr')
  const [dateFormat, setDateFormat] = useState('mm-dd-yyyy')

  return (
    <div className='flex flex-col gap-6'>
      <SettingsSection title='Workspace' description='Your workspace name and how it appears to customers.'>
        <div className='flex flex-col gap-2'>
          <Label htmlFor='account-settings-12-name'>Workspace name</Label>
          <Input id='account-settings-12-name' value={name} onChange={e => setName(e.target.value)} />
        </div>

        <div className='flex flex-col gap-2'>
          <Label htmlFor='account-settings-12-customer-name'>Customer-facing name</Label>
          <Input
            id='account-settings-12-customer-name'
            placeholder='Same as workspace name'
            value={customerFacingName}
            onChange={e => setCustomerFacingName(e.target.value)}
          />
          <p className='text-muted-foreground text-xs'>
            Shown to customers in messages and emails. Defaults to your workspace name if blank.
          </p>
        </div>

        <div className='flex flex-col gap-2'>
          <Label htmlFor='account-settings-12-support-email'>Support email</Label>
          <Input
            id='account-settings-12-support-email'
            type='email'
            placeholder='support@company.com'
            value={supportEmail}
            onChange={e => setSupportEmail(e.target.value)}
          />
          <p className='text-muted-foreground text-xs'>The reply-to address for outgoing email conversations.</p>
        </div>
      </SettingsSection>

      <SettingsSection
        title='Localization'
        description='The time zone, language and date format used across the workspace.'
        footer={
          <Button type='button' onClick={() => toast.success('Workspace settings saved')}>
            Save changes
          </Button>
        }
      >
        <div className='flex flex-col gap-2'>
          <Label htmlFor='account-settings-12-timezone'>Time zone</Label>
          <Select items={TIMEZONE_OPTIONS} value={timezone} onValueChange={value => value && setTimezone(value)}>
            <SelectTrigger id='account-settings-12-timezone' className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {TIMEZONE_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className='flex flex-col gap-2'>
          <Label htmlFor='account-settings-12-language'>Default language</Label>
          <Select items={LANGUAGE_OPTIONS} value={language} onValueChange={value => value && setLanguage(value)}>
            <SelectTrigger id='account-settings-12-language' className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {LANGUAGE_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className='flex flex-col gap-2'>
          <Label htmlFor='account-settings-12-date-format'>Date format</Label>
          <Select items={DATE_FORMAT_OPTIONS} value={dateFormat} onValueChange={value => value && setDateFormat(value)}>
            <SelectTrigger id='account-settings-12-date-format' className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {DATE_FORMAT_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </SettingsSection>
    </div>
  )
}

export default General
