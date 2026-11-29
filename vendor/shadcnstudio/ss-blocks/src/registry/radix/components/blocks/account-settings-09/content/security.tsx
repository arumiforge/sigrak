'use client'

import { useState } from 'react'
import type { ReactElement } from 'react'

import { toast } from 'sonner'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

type Session = {
  id: string
  device: string
  browser: string
  location: string
  ipAddress: string
  lastActive: string
  isCurrent: boolean
  deviceIcon: 'desktop' | 'mobile' | 'tablet'
}

const initialSessions: Session[] = [
  {
    id: 'session-1',
    device: 'MacBook Pro',
    browser: 'Chrome on macOS',
    location: 'New York, US',
    ipAddress: '192.168.1.24',
    lastActive: 'Active now',
    isCurrent: true,
    deviceIcon: 'desktop'
  },
  {
    id: 'session-2',
    device: 'iPhone 15',
    browser: 'Safari on iOS',
    location: 'New York, US',
    ipAddress: '192.168.1.31',
    lastActive: 'Active 2 hours ago',
    isCurrent: false,
    deviceIcon: 'mobile'
  },
  {
    id: 'session-3',
    device: 'iPad Air',
    browser: 'Safari on iPadOS',
    location: 'Austin, US',
    ipAddress: '10.0.0.14',
    lastActive: 'Active 3 days ago',
    isCurrent: false,
    deviceIcon: 'tablet'
  }
]

const loginHistory = [
  {
    id: 'login-1',
    device: 'MacBook Pro',
    browser: 'Chrome on macOS',
    location: 'New York, US',
    date: 'Today, 9:14 AM',
    status: 'Success'
  },
  {
    id: 'login-2',
    device: 'iPhone 15',
    browser: 'Safari on iOS',
    location: 'New York, US',
    date: 'Yesterday, 6:02 PM',
    status: 'Success'
  },
  {
    id: 'login-3',
    device: 'Unknown device',
    browser: 'Firefox on Windows',
    location: 'Lagos, NG',
    date: '2 days ago',
    status: 'Failed'
  }
]

const LOGIN_STATUS_STYLES: Record<string, string> = {
  Success: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
  Failed: 'bg-destructive/10 text-destructive'
}

const DEVICE_ICON_PROPS: Record<Session['deviceIcon'], ReactElement> = {
  desktop: (
    <IconPlaceholder
      lucide='MonitorIcon'
      tabler='IconDeviceDesktop'
      hugeicons='ComputerIcon'
      phosphor='MonitorIcon'
      remixicon='RiComputerLine'
      className='text-muted-foreground size-5'
    />
  ),
  mobile: (
    <IconPlaceholder
      lucide='SmartphoneIcon'
      tabler='IconDeviceMobile'
      hugeicons='SmartPhone01Icon'
      phosphor='DeviceMobileCameraIcon'
      remixicon='RiSmartphoneLine'
      className='text-muted-foreground size-5'
    />
  ),
  tablet: (
    <IconPlaceholder
      lucide='TabletIcon'
      tabler='IconDeviceTablet'
      hugeicons='Tablet01Icon'
      phosphor='DeviceTabletCameraIcon'
      remixicon='RiTabletLine'
      className='text-muted-foreground size-5'
    />
  )
}

const ChangePassword = () => {
  const [values, setValues] = useState({ current: '', next: '', confirm: '' })

  const handleSubmit = () => {
    setValues({ current: '', next: '', confirm: '' })
    toast.success('Password updated')
  }

  return (
    <FieldGroup>
      <Field orientation='responsive'>
        <FieldContent>
          <FieldLabel>Password</FieldLabel>
          <FieldDescription>Use at least 8 characters, mixing letters, numbers and symbols</FieldDescription>
        </FieldContent>
      </Field>

      <Field orientation='responsive' className='flex-col!'>
        <FieldContent>
          <FieldLabel htmlFor='account-settings-09-current-password'>Current password</FieldLabel>
        </FieldContent>
        <Input
          id='account-settings-09-current-password'
          type='password'
          placeholder='Current password'
          value={values.current}
          onChange={e => setValues(prev => ({ ...prev, current: e.target.value }))}
          className='w-full!'
        />
      </Field>

      <Field orientation='responsive' className='flex-col!'>
        <FieldContent>
          <FieldLabel htmlFor='account-settings-09-new-password'>New password</FieldLabel>
        </FieldContent>
        <Input
          id='account-settings-09-new-password'
          type='password'
          placeholder='New password'
          value={values.next}
          onChange={e => setValues(prev => ({ ...prev, next: e.target.value }))}
          className='w-full!'
        />
      </Field>

      <Field orientation='responsive' className='flex-col!'>
        <FieldContent>
          <FieldLabel htmlFor='account-settings-09-confirm-password'>Confirm new password</FieldLabel>
        </FieldContent>
        <Input
          id='account-settings-09-confirm-password'
          type='password'
          placeholder='Confirm new password'
          value={values.confirm}
          onChange={e => setValues(prev => ({ ...prev, confirm: e.target.value }))}
          className='w-full!'
        />
      </Field>

      <div>
        <Button type='button' onClick={handleSubmit}>
          Update password
        </Button>
      </div>
    </FieldGroup>
  )
}

const TwoFactor = () => {
  const [enabled, setEnabled] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const handleEnable = () => {
    setEnabled(true)
    setIsDialogOpen(false)
    toast.success('Two-factor authentication enabled')
  }

  const handleDisable = () => {
    setEnabled(false)
    toast.success('Two-factor authentication disabled')
  }

  return (
    <Field orientation='responsive'>
      <FieldContent>
        <FieldLabel>Two-factor authentication</FieldLabel>
        <FieldDescription>
          {enabled ? 'Enabled via authenticator app' : 'Add an extra layer of security to your account'}
        </FieldDescription>
      </FieldContent>
      <div className='flex items-center gap-3'>
        {enabled ? (
          <>
            <Badge className='bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'>Enabled</Badge>
            <Button type='button' variant='outline' onClick={handleDisable}>
              Disable
            </Button>
          </>
        ) : (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button type='button'>Enable 2FA</Button>
            </DialogTrigger>
            <DialogContent className='sm:max-w-100'>
              <DialogHeader>
                <DialogTitle>Enable two-factor authentication</DialogTitle>
                <DialogDescription>
                  Scan the QR code with your authenticator app, then confirm with the generated code.
                </DialogDescription>
              </DialogHeader>
              <div className='flex flex-col-reverse gap-4 sm:flex-row sm:justify-end'>
                <DialogClose asChild>
                  <Button variant='outline'>Cancel</Button>
                </DialogClose>
                <Button type='button' onClick={handleEnable}>
                  Verify &amp; Enable
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </Field>
  )
}

const AppLock = () => {
  const [enabled, setEnabled] = useState(false)

  return (
    <Field orientation='horizontal' className='items-center!'>
      <FieldContent>
        <FieldLabel htmlFor='account-settings-09-app-lock'>PIN / biometric app lock</FieldLabel>
        <FieldDescription>Require a PIN or biometric unlock every time you reopen the app</FieldDescription>
      </FieldContent>
      <Switch
        id='account-settings-09-app-lock'
        checked={enabled}
        onCheckedChange={checked => {
          setEnabled(checked)
          toast.success(checked ? 'App lock enabled' : 'App lock disabled')
        }}
      />
    </Field>
  )
}

const Sessions = () => {
  const [sessions, setSessions] = useState(initialSessions)

  const otherSessionsCount = sessions.filter(session => !session.isCurrent).length

  const handleSignOut = (id: string) => {
    setSessions(prev => prev.filter(session => session.id !== id))
    toast.success('Signed out of device')
  }

  const handleSignOutAll = () => {
    setSessions(prev => prev.filter(session => session.isCurrent))
    toast.success('Signed out of all other devices')
  }

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex justify-between gap-2 max-sm:flex-col sm:items-center'>
        <div>
          <FieldLabel>Active sessions</FieldLabel>
          <FieldDescription>Devices currently signed in to your account</FieldDescription>
        </div>
        {otherSessionsCount > 0 && (
          <Button type='button' variant='outline' onClick={handleSignOutAll}>
            Sign out all other devices
          </Button>
        )}
      </div>

      <div className='flex flex-col gap-3'>
        {sessions.map(session => (
          <div key={session.id} className='flex items-center justify-between gap-3 rounded-lg border p-3'>
            <div className='flex min-w-0 items-center gap-3'>
              <div className='bg-muted flex size-10 shrink-0 items-center justify-center rounded-lg'>
                {DEVICE_ICON_PROPS[session.deviceIcon]}
              </div>
              <div className='min-w-0'>
                <div className='flex flex-wrap items-center gap-2'>
                  <p className='truncate text-sm font-medium'>{session.device}</p>
                  {session.isCurrent && (
                    <Badge className='bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'>
                      This device
                    </Badge>
                  )}
                </div>
                <p className='text-muted-foreground truncate text-xs'>
                  {session.browser} · {session.location} · {session.ipAddress}
                </p>
                <p className='text-muted-foreground text-xs'>{session.lastActive}</p>
              </div>
            </div>

            {!session.isCurrent && (
              <Button type='button' variant='ghost' onClick={() => handleSignOut(session.id)}>
                Sign out
              </Button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

const LoginHistory = () => {
  return (
    <div className='flex flex-col gap-4'>
      <div>
        <FieldLabel>Login history</FieldLabel>
        <FieldDescription>Recent sign-in attempts on your account</FieldDescription>
      </div>

      <div className='overflow-x-auto rounded-lg border'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Device</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loginHistory.map(event => (
              <TableRow key={event.id}>
                <TableCell>
                  <p className='font-medium'>{event.device}</p>
                  <p className='text-muted-foreground text-xs'>{event.browser}</p>
                </TableCell>
                <TableCell className='text-muted-foreground'>{event.location}</TableCell>
                <TableCell className='text-muted-foreground text-xs'>{event.date}</TableCell>
                <TableCell>
                  <Badge className={cn('rounded-sm', LOGIN_STATUS_STYLES[event.status])}>{event.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

const Security = () => {
  return (
    <div className='flex flex-col gap-6'>
      <div>
        <h2 className='text-lg font-semibold'>Security</h2>
        <p className='text-muted-foreground text-sm'>Keep your account protected with strong authentication</p>
      </div>

      <ChangePassword />
      <Separator />
      <TwoFactor />
      <Separator />
      <AppLock />
      <Separator />
      <Sessions />
      <Separator />
      <LoginHistory />
    </div>
  )
}

export default Security
