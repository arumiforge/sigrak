'use client'

import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import DangerZone from '@/components/shadcn-studio/blocks/account-settings-08/content/danger-zone'
import type { ProfileInfo } from '@/components/shadcn-studio/blocks/account-settings-08/account-settings-08'

type ProfileProps = {
  profile: ProfileInfo
  onProfileChange: (updater: (prev: ProfileInfo) => ProfileInfo) => void
}

const PersonalInformation = ({ profile, onProfileChange }: ProfileProps) => {
  const avatarInputRef = useRef<HTMLInputElement | null>(null)
  const [form, setForm] = useState({ firstName: profile.firstName, lastName: profile.lastName, email: profile.email })

  const openPicker = () => avatarInputRef.current?.click()

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    if (!file || !file.type.startsWith('image/')) {
      e.currentTarget.value = ''

      return
    }

    const url = URL.createObjectURL(file)

    onProfileChange(prev => ({ ...prev, avatar: url }))
  }

  const removeAvatar = () => {
    onProfileChange(prev => ({ ...prev, avatar: '' }))
    if (avatarInputRef.current) avatarInputRef.current.value = ''
  }

  const handleSave = () => {
    onProfileChange(prev => ({ ...prev, ...form }))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className='text-base font-semibold'>Personal Information</CardTitle>
      </CardHeader>
      <CardContent className='flex flex-col gap-5'>
        <div className='w-full space-y-2'>
          <Label>Your Avatar</Label>
          <div className='flex items-center gap-4'>
            <div
              role='button'
              tabIndex={0}
              aria-label='Upload your avatar'
              onClick={openPicker}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  openPicker()
                }
              }}
              className='flex h-20 w-20 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-dashed hover:opacity-95'
            >
              {profile.avatar ? (
                <img src={profile.avatar} alt='avatar preview' className='h-full w-full object-cover' />
              ) : (
                <IconPlaceholder
                  lucide='ImageIcon'
                  tabler='IconPhoto'
                  hugeicons='Image02Icon'
                  phosphor='ImageIcon'
                  remixicon='RiImageLine'
                />
              )}
            </div>

            <div className='flex items-center gap-2'>
              <input
                ref={avatarInputRef}
                type='file'
                accept='image/*'
                className='hidden'
                onChange={handleAvatarChange}
              />
              <Button type='button' variant='outline' onClick={openPicker} className='flex items-center gap-2'>
                <IconPlaceholder
                  lucide='UploadCloudIcon'
                  tabler='IconCloudUpload'
                  hugeicons='CloudUploadIcon'
                  phosphor='CloudArrowUpIcon'
                  remixicon='RiUploadCloud2Line'
                />
                Upload avatar
              </Button>
              <Button
                type='button'
                variant='ghost'
                onClick={removeAvatar}
                disabled={!profile.avatar}
                className='text-destructive!'
              >
                <IconPlaceholder
                  lucide='TrashIcon'
                  tabler='IconTrash'
                  hugeicons='Delete01Icon'
                  phosphor='TrashSimpleIcon'
                  remixicon='RiDeleteBin7Line'
                />
              </Button>
            </div>
          </div>
          <p className='text-muted-foreground text-sm'>Pick a photo up to 1MB.</p>
        </div>

        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
          <div className='flex flex-col items-start gap-2'>
            <Label htmlFor='account-settings-08-first-name'>First Name</Label>
            <Input
              id='account-settings-08-first-name'
              value={form.firstName}
              onChange={e => setForm(prev => ({ ...prev, firstName: e.target.value }))}
            />
          </div>
          <div className='flex flex-col items-start gap-2'>
            <Label htmlFor='account-settings-08-last-name'>Last Name</Label>
            <Input
              id='account-settings-08-last-name'
              value={form.lastName}
              onChange={e => setForm(prev => ({ ...prev, lastName: e.target.value }))}
            />
          </div>
          <div className='flex flex-col items-start gap-2 sm:col-span-2'>
            <Label htmlFor='account-settings-08-email'>Email Address</Label>
            <Input
              id='account-settings-08-email'
              type='email'
              value={form.email}
              onChange={e => setForm(prev => ({ ...prev, email: e.target.value }))}
            />
          </div>
        </div>

        <div className='flex justify-end'>
          <Button type='button' onClick={handleSave}>
            Save Changes
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

const Password = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className='text-base font-semibold'>Password</CardTitle>
      </CardHeader>
      <CardContent className='flex flex-col gap-4'>
        <div className='flex flex-col items-start gap-2'>
          <Label htmlFor='account-settings-08-current-password'>Current Password</Label>
          <Input id='account-settings-08-current-password' type='password' placeholder='Enter current password' />
        </div>
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
          <div className='flex flex-col items-start gap-2'>
            <Label htmlFor='account-settings-08-new-password'>New Password</Label>
            <Input id='account-settings-08-new-password' type='password' placeholder='Enter new password' />
          </div>
          <div className='flex flex-col items-start gap-2'>
            <Label htmlFor='account-settings-08-confirm-password'>Confirm Password</Label>
            <Input id='account-settings-08-confirm-password' type='password' placeholder='Confirm new password' />
          </div>
        </div>
        <div className='flex justify-end'>
          <Button type='submit'>Update Password</Button>
        </div>
      </CardContent>
    </Card>
  )
}

const SocialProfiles = () => {
  const [urls, setUrls] = useState(['https://twitter.com/ameliacarter', 'https://linkedin.com/in/ameliacarter', ''])

  const addUrl = () => setUrls(prev => [...prev, ''])

  const updateUrl = (index: number, value: string) => setUrls(prev => prev.map((url, i) => (i === index ? value : url)))

  return (
    <Card>
      <CardHeader>
        <CardTitle className='text-base font-semibold'>Social Profiles</CardTitle>
      </CardHeader>
      <CardContent className='flex flex-col gap-4'>
        <div className='flex flex-col gap-3'>
          {urls.map((url, index) => (
            <Input
              key={index}
              type='text'
              placeholder='Link to social profile'
              value={url}
              onChange={e => updateUrl(index, e.target.value)}
            />
          ))}
        </div>
        <div className='flex items-center justify-between gap-4'>
          <Button type='button' variant='outline' onClick={addUrl}>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
            />
            Add URL
          </Button>
          <Button type='button'>Save Changes</Button>
        </div>
      </CardContent>
    </Card>
  )
}

const Profile = ({ profile, onProfileChange }: ProfileProps) => {
  return (
    <div className='flex flex-col gap-6'>
      <div>
        <h1 className='text-2xl font-bold'>Profile</h1>
        <p className='text-muted-foreground text-sm'>Manage your personal details and account security</p>
      </div>

      <PersonalInformation profile={profile} onProfileChange={onProfileChange} />
      <Password />
      <SocialProfiles />
      <DangerZone />
    </div>
  )
}

export default Profile
