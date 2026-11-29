'use client'

import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'

import { toast } from 'sonner'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'

const RISK_PROFILE_OPTIONS = [
  { value: 'conservative', label: 'Conservative' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'aggressive', label: 'Aggressive' }
]

type ProfileFormValues = {
  avatar: string
  fullName: string
  email: string
  phone: string
  riskProfile: string
}

const initialProfile: ProfileFormValues = {
  avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png',
  fullName: 'Amelia Carter',
  email: 'amelia.carter@example.com',
  phone: '9876543210',
  riskProfile: 'moderate'
}

const getInitials = (name: string) =>
  name
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

const Profile = () => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [form, setForm] = useState(initialProfile)

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    if (!file) return

    const reader = new FileReader()

    reader.onload = () => setForm(prev => ({ ...prev, avatar: reader.result as string }))
    reader.readAsDataURL(file)
  }

  const handleSubmit = () => {
    toast.success('Profile updated')
  }

  return (
    <div className='flex flex-col gap-6'>
      <div>
        <h2 className='text-lg font-semibold'>Profile</h2>
        <p className='text-muted-foreground text-sm'>Manage your personal details and investing preferences</p>
      </div>

      <FieldGroup>
        <Field orientation='responsive'>
          <FieldContent>
            <FieldLabel>Photo</FieldLabel>
            <FieldDescription>JPG, PNG or WEBP. Max 2MB.</FieldDescription>
          </FieldContent>
          <div className='flex items-center gap-4'>
            <Avatar className='size-16'>
              <AvatarImage src={form.avatar} alt={form.fullName} />
              <AvatarFallback>{getInitials(form.fullName)}</AvatarFallback>
            </Avatar>
            <Button type='button' variant='outline' onClick={() => fileInputRef.current?.click()}>
              <IconPlaceholder
                lucide='CameraIcon'
                tabler='IconCamera'
                hugeicons='Camera01Icon'
                phosphor='CameraIcon'
                remixicon='RiCameraLine'
              />
              Change photo
            </Button>
            <input
              ref={fileInputRef}
              type='file'
              accept='image/png,image/jpeg,image/webp'
              className='sr-only'
              onChange={handleAvatarChange}
            />
          </div>
        </Field>

        <Separator />

        <Field orientation='responsive'>
          <FieldContent>
            <FieldLabel htmlFor='account-settings-09-full-name'>Full name</FieldLabel>
          </FieldContent>
          <Input
            id='account-settings-09-full-name'
            placeholder='Full name'
            value={form.fullName}
            onChange={e => setForm(prev => ({ ...prev, fullName: e.target.value }))}
            className='w-full sm:w-64'
          />
        </Field>

        <Field orientation='responsive'>
          <FieldContent>
            <FieldLabel htmlFor='account-settings-09-email'>Email</FieldLabel>
            <FieldDescription>Used for sign-in and account notifications</FieldDescription>
          </FieldContent>
          <Input
            id='account-settings-09-email'
            type='email'
            placeholder='Email'
            value={form.email}
            onChange={e => setForm(prev => ({ ...prev, email: e.target.value }))}
            className='w-full sm:w-64'
          />
        </Field>

        <Field orientation='responsive'>
          <FieldContent>
            <FieldLabel htmlFor='account-settings-09-phone'>Phone</FieldLabel>
          </FieldContent>
          <Input
            id='account-settings-09-phone'
            placeholder='Phone'
            inputMode='numeric'
            maxLength={10}
            value={form.phone}
            onChange={e => setForm(prev => ({ ...prev, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
            className='w-full sm:w-64'
          />
        </Field>

        <Separator />

        <Field orientation='responsive'>
          <FieldContent>
            <FieldLabel htmlFor='account-settings-09-risk-profile'>Investor risk profile</FieldLabel>
            <FieldDescription>Used to personalize investment suggestions across the app</FieldDescription>
          </FieldContent>
          <Select
            items={RISK_PROFILE_OPTIONS}
            value={form.riskProfile}
            onValueChange={value => value && setForm(prev => ({ ...prev, riskProfile: value }))}
          >
            <SelectTrigger id='account-settings-09-risk-profile' className='w-full sm:w-64'>
              <SelectValue placeholder='Risk profile' />
            </SelectTrigger>
            <SelectContent className='p-1'>
              <SelectGroup>
                {RISK_PROFILE_OPTIONS.map(option => (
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
        <Button type='button' onClick={handleSubmit}>
          Save Changes
        </Button>
      </div>
    </div>
  )
}

export default Profile
