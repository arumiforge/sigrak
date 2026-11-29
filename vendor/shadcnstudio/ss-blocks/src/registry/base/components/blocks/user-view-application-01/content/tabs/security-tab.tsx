'use client'

// React Imports
import { useState } from 'react'

import { Eye, EyeOff } from 'lucide-react'

// Type Imports
import type { AppUser } from '@/components/shadcn-studio/blocks/user-view-application-01/user-view-application-01'

// Component Imports
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

type SecurityTabProps = {
  user: AppUser
}

const SecurityTab = ({ user }: SecurityTabProps) => {
  const [isTwoFactorEnabled, setIsTwoFactorEnabled] = useState(user.twoFactorEnabled ?? false)

  const [visiblePasswords, setVisiblePasswords] = useState({
    current: false,
    new: false,
    confirm: false
  })

  const recentDevices = user.recentDevices ?? []

  const togglePasswordVisibility = (field: keyof typeof visiblePasswords) => {
    setVisiblePasswords(passwords => ({ ...passwords, [field]: !passwords[field] }))
  }

  return (
    <div className='space-y-6'>
      <Card>
        <CardHeader>
          <CardTitle className='text-base'>Change Password</CardTitle>
        </CardHeader>
        <CardContent className='gap-0 space-y-4'>
          <div className='grid gap-4 md:grid-cols-2'>
            <div className='space-y-2'>
              <Label htmlFor='current-password'>Current Password</Label>
              <div className='relative'>
                <Input
                  id='current-password'
                  type={visiblePasswords.current ? 'text' : 'password'}
                  placeholder='············'
                  className='pr-10'
                />
                <Button
                  type='button'
                  variant='ghost'
                  size='icon-sm'
                  className='absolute top-1/2 right-1 -translate-y-1/2'
                  onClick={() => togglePasswordVisibility('current')}
                  aria-label={visiblePasswords.current ? 'Hide current password' : 'Show current password'}
                >
                  {visiblePasswords.current ? <EyeOff /> : <Eye />}
                </Button>
              </div>
            </div>
            <div className='space-y-2'>
              <Label htmlFor='new-password'>New Password</Label>
              <div className='relative'>
                <Input
                  id='new-password'
                  type={visiblePasswords.new ? 'text' : 'password'}
                  placeholder='············'
                  className='pr-10'
                />
                <Button
                  type='button'
                  variant='ghost'
                  size='icon-sm'
                  className='absolute top-1/2 right-1 -translate-y-1/2'
                  onClick={() => togglePasswordVisibility('new')}
                  aria-label={visiblePasswords.new ? 'Hide new password' : 'Show new password'}
                >
                  {visiblePasswords.new ? <EyeOff /> : <Eye />}
                </Button>
              </div>
            </div>
            <div className='space-y-2 md:max-w-md'>
              <Label htmlFor='confirm-password'>Confirm New Password</Label>
              <div className='relative'>
                <Input
                  id='confirm-password'
                  type={visiblePasswords.confirm ? 'text' : 'password'}
                  placeholder='············'
                  className='pr-10'
                />
                <Button
                  type='button'
                  variant='ghost'
                  size='icon-sm'
                  className='absolute top-1/2 right-1 -translate-y-1/2'
                  onClick={() => togglePasswordVisibility('confirm')}
                  aria-label={visiblePasswords.confirm ? 'Hide confirmation password' : 'Show confirmation password'}
                >
                  {visiblePasswords.confirm ? <EyeOff /> : <Eye />}
                </Button>
              </div>
            </div>
          </div>
          <ul className='text-muted-foreground list-inside list-disc space-y-1 text-sm'>
            <li>Minimum 8 characters long — the more, the better</li>
            <li>At least one lowercase &amp; one uppercase character</li>
            <li>At least one number, symbol, or whitespace character</li>
          </ul>
          <Button>Save Changes</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className='flex flex-row items-center justify-between gap-4'>
          <div>
            <CardTitle className='text-base'>Two-steps verification</CardTitle>
            <p className='text-muted-foreground mt-1 text-sm'>Keep your account secure with authentication step.</p>
          </div>
          <Switch
            checked={isTwoFactorEnabled}
            onCheckedChange={setIsTwoFactorEnabled}
            aria-label='Two-step verification'
          />
        </CardHeader>
        <CardContent>
          <p className='text-muted-foreground text-sm'>
            {isTwoFactorEnabled
              ? 'Two-factor authentication is enabled for this account.'
              : 'Two-factor authentication is not enabled yet.'}
          </p>
        </CardContent>
      </Card>

      <Card className='gap-0 py-0'>
        <CardHeader className='border-b px-6 py-4'>
          <CardTitle className='text-base'>Recent Devices</CardTitle>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow className='hover:bg-transparent'>
              <TableHead className='text-muted-foreground pl-6'>Browser</TableHead>
              <TableHead className='text-muted-foreground'>Device</TableHead>
              <TableHead className='text-muted-foreground'>Location</TableHead>
              <TableHead className='text-muted-foreground pr-6 text-right'>Recent Activity</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recentDevices.length === 0 ? (
              <TableRow className='hover:bg-transparent'>
                <TableCell colSpan={4} className='text-muted-foreground py-8 text-center text-sm'>
                  No recent devices found.
                </TableCell>
              </TableRow>
            ) : (
              recentDevices.map(device => (
                <TableRow key={device.id}>
                  <TableCell className='pl-6 font-medium'>{device.browser}</TableCell>
                  <TableCell className='text-muted-foreground'>{device.device}</TableCell>
                  <TableCell className='text-muted-foreground'>{device.location}</TableCell>
                  <TableCell className='pr-6 text-right'>
                    {device.isCurrentDevice ? (
                      <span className='text-primary text-sm font-medium'>{device.lastActive}</span>
                    ) : (
                      <span className='text-muted-foreground text-sm'>{device.lastActive}</span>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}

export default SecurityTab
