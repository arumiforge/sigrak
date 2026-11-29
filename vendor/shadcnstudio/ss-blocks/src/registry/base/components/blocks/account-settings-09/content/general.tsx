'use client'

import { useState } from 'react'

import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'

const LANGUAGE_OPTIONS = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Spanish' },
  { value: 'fr', label: 'French' },
  { value: 'de', label: 'German' }
]

const CURRENCY_OPTIONS = [
  { value: 'usd', label: 'US Dollar (USD)' },
  { value: 'eur', label: 'Euro (EUR)' },
  { value: 'gbp', label: 'British Pound (GBP)' },
  { value: 'inr', label: 'Indian Rupee (INR)' }
]

const TIMEZONE_OPTIONS = [
  { value: 'utc-8', label: '(UTC-08:00) Pacific Time — Los Angeles' },
  { value: 'utc-5', label: '(UTC-05:00) Eastern Time — New York' },
  { value: 'utc+0', label: '(UTC+00:00) Greenwich Mean Time — London' },
  { value: 'utc+5:30', label: '(UTC+05:30) India Standard Time — Mumbai' }
]

const FISCAL_YEAR_OPTIONS = [
  { value: 'january', label: 'January' },
  { value: 'april', label: 'April' },
  { value: 'july', label: 'July' },
  { value: 'october', label: 'October' }
]

type GeneralPreferences = {
  language: string
  currency: string
  timezone: string
  fiscalYearStart: string
}

const initialPreferences: GeneralPreferences = {
  language: 'en',
  currency: 'usd',
  timezone: 'utc-5',
  fiscalYearStart: 'january'
}

const General = () => {
  const [preferences, setPreferences] = useState(initialPreferences)

  const updatePreference = (key: keyof GeneralPreferences, value: string) => {
    setPreferences(prev => ({ ...prev, [key]: value }))
    toast.success('Preference updated')
  }

  return (
    <div className='flex flex-col gap-6'>
      <div>
        <h2 className='text-lg font-semibold'>General</h2>
        <p className='text-muted-foreground text-sm'>Manage the defaults used across your Finora workspace</p>
      </div>

      <FieldGroup>
        <Field orientation='responsive'>
          <FieldContent>
            <FieldLabel htmlFor='account-settings-09-language'>Language</FieldLabel>
            <FieldDescription>The language used across the app interface</FieldDescription>
          </FieldContent>
          <Select
            items={LANGUAGE_OPTIONS}
            value={preferences.language}
            onValueChange={value => value && updatePreference('language', value)}
          >
            <SelectTrigger id='account-settings-09-language' className='input-sm w-full sm:w-64'>
              <SelectValue placeholder='Language' />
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
        </Field>

        <Separator />

        <Field orientation='responsive'>
          <FieldContent>
            <FieldLabel htmlFor='account-settings-09-currency'>Currency</FieldLabel>
            <FieldDescription>Default currency used to display amounts across the app</FieldDescription>
          </FieldContent>
          <Select
            items={CURRENCY_OPTIONS}
            value={preferences.currency}
            onValueChange={value => value && updatePreference('currency', value)}
          >
            <SelectTrigger id='account-settings-09-currency' className='input-sm w-full sm:w-64'>
              <SelectValue placeholder='Currency' />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {CURRENCY_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <Field orientation='responsive'>
          <FieldContent>
            <FieldLabel htmlFor='account-settings-09-timezone'>Timezone</FieldLabel>
            <FieldDescription>Used to display timestamps on transactions and activity</FieldDescription>
          </FieldContent>
          <Select
            items={TIMEZONE_OPTIONS}
            value={preferences.timezone}
            onValueChange={value => value && updatePreference('timezone', value)}
          >
            <SelectTrigger id='account-settings-09-timezone' className='input-sm w-full sm:w-64'>
              <SelectValue placeholder='Timezone' />
            </SelectTrigger>
            <SelectContent className='w-auto min-w-(--anchor-width)'>
              <SelectGroup>
                {TIMEZONE_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <Separator />

        <Field orientation='responsive'>
          <FieldContent>
            <FieldLabel htmlFor='account-settings-09-fiscal-year'>Fiscal year start</FieldLabel>
            <FieldDescription>The month your financial year begins, used for yearly reports</FieldDescription>
          </FieldContent>
          <Select
            items={FISCAL_YEAR_OPTIONS}
            value={preferences.fiscalYearStart}
            onValueChange={value => value && updatePreference('fiscalYearStart', value)}
          >
            <SelectTrigger id='account-settings-09-fiscal-year' className='input-sm w-full sm:w-64'>
              <SelectValue placeholder='Fiscal year start' />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {FISCAL_YEAR_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
      </FieldGroup>

      <div className='flex justify-end'>
        <Button type='button' onClick={() => toast.success('General settings saved')}>
          Save Changes
        </Button>
      </div>
    </div>
  )
}

export default General
