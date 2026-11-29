'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

type NotificationSetting = {
  id: string
  label: string
  description: string
  email: boolean
  push: boolean
}

const initialSettings: NotificationSetting[] = [
  {
    id: 'account-activity',
    label: 'Account Activity',
    description: 'Sign-ins, password changes and profile updates',
    email: true,
    push: true
  },
  {
    id: 'security-alerts',
    label: 'Security Alerts',
    description: 'Suspicious activity and new device sign-ins',
    email: true,
    push: true
  },
  {
    id: 'product-updates',
    label: 'Product Updates',
    description: 'New features, tips and product announcements',
    email: true,
    push: false
  },
  {
    id: 'billing-invoices',
    label: 'Billing & Invoices',
    description: 'Payment receipts and upcoming renewals',
    email: true,
    push: false
  },
  {
    id: 'marketing-emails',
    label: 'Marketing Emails',
    description: 'Offers, surveys and promotional content',
    email: false,
    push: false
  }
]

const Notifications = () => {
  const [settings, setSettings] = useState(initialSettings)

  const toggle = (id: string, channel: 'email' | 'push') =>
    setSettings(prev => prev.map(item => (item.id === id ? { ...item, [channel]: !item[channel] } : item)))

  return (
    <div className='flex flex-col gap-6'>
      <div>
        <h1 className='text-2xl font-bold'>Notifications</h1>
        <p className='text-muted-foreground text-sm'>Choose how you want to be notified about account activity</p>
      </div>

      <Card className='pt-0'>
        <CardContent className='border-b px-0'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead className='text-center'>
                  <span className='inline-flex items-center gap-1.5'>
                    <IconPlaceholder
                      lucide='MailIcon'
                      tabler='IconMail'
                      hugeicons='MailIcon'
                      phosphor='EnvelopeIcon'
                      remixicon='RiMailLine'
                      className='size-4'
                    />
                    Email
                  </span>
                </TableHead>
                <TableHead className='text-center'>
                  <span className='inline-flex items-center gap-1.5'>
                    <IconPlaceholder
                      lucide='BellIcon'
                      tabler='IconBell'
                      hugeicons='Notification03Icon'
                      phosphor='BellIcon'
                      remixicon='RiNotification3Line'
                      className='size-4'
                    />
                    Push
                  </span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {settings.map(setting => (
                <TableRow key={setting.id}>
                  <TableCell>
                    <p className='font-medium'>{setting.label}</p>
                    <p className='text-muted-foreground text-sm'>{setting.description}</p>
                  </TableCell>
                  <TableCell className='text-center'>
                    <Switch
                      checked={setting.email}
                      onCheckedChange={() => toggle(setting.id, 'email')}
                      aria-label={`Email notifications for ${setting.label}`}
                    />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Switch
                      checked={setting.push}
                      onCheckedChange={() => toggle(setting.id, 'push')}
                      aria-label={`Push notifications for ${setting.label}`}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
        <CardContent className='flex justify-end'>
          <Button type='button'>Save Changes</Button>
        </CardContent>
      </Card>
    </div>
  )
}

export default Notifications
