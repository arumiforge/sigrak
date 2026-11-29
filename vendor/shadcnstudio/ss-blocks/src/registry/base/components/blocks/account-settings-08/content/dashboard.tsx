import type { ReactNode } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

const stats: {
  label: string
  value: string
  icon: ReactNode
}[] = [
  {
    label: 'Current Plan',
    value: 'Pro',
    icon: (
      <IconPlaceholder
        lucide='SparklesIcon'
        tabler='IconSparkles'
        hugeicons='SparklesIcon'
        phosphor='SparkleIcon'
        remixicon='RiSparklingLine'
        className='text-foreground size-6'
      />
    )
  },
  {
    label: 'Active Sessions',
    value: '3',
    icon: (
      <IconPlaceholder
        lucide='MonitorIcon'
        tabler='IconDeviceDesktop'
        hugeicons='ComputerIcon'
        phosphor='MonitorIcon'
        remixicon='RiComputerLine'
        className='text-foreground size-6'
      />
    )
  },
  {
    label: 'Storage Used',
    value: '2.4 GB',
    icon: (
      <IconPlaceholder
        lucide='DatabaseIcon'
        tabler='IconDatabase'
        hugeicons='Database01Icon'
        phosphor='DatabaseIcon'
        remixicon='RiDatabase2Line'
        className='text-foreground size-6'
      />
    )
  },
  {
    label: 'Security Score',
    value: '86%',
    icon: (
      <IconPlaceholder
        lucide='ShieldCheckIcon'
        tabler='IconShieldCheck'
        hugeicons='ShieldEnergyIcon'
        phosphor='ShieldCheckIcon'
        remixicon='RiShieldCheckLine'
        className='text-foreground size-6'
      />
    )
  }
]

const recentActivity = [
  { event: 'Signed in from Chrome on Windows', date: 'Today, 10:24 AM', status: 'Success' },
  { event: 'Password changed successfully', date: 'Yesterday, 4:12 PM', status: 'Success' },
  { event: 'Failed login attempt blocked', date: '3 days ago', status: 'Blocked' },
  { event: 'New device authorized', date: '1 week ago', status: 'Success' }
]

const recentTransactions = [
  { invoice: 'INV-2461', date: 'Jul 1, 2026', amount: '$49.00', status: 'Paid' },
  { invoice: 'INV-2398', date: 'Jun 1, 2026', amount: '$49.00', status: 'Paid' },
  { invoice: 'INV-2312', date: 'May 1, 2026', amount: '$49.00', status: 'Paid' }
]

const STATUS_CLASSNAME: Record<string, string> = {
  Success: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
  Paid: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
  Refunded: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400'
}

type DashboardProps = {
  firstName: string
  onNavigate: (section: 'transactions') => void
}

const Dashboard = ({ firstName, onNavigate }: DashboardProps) => {
  return (
    <div className='flex flex-col gap-6'>
      <div>
        <h1 className='text-2xl font-bold'>Welcome back, {firstName}!</h1>
        <p className='text-muted-foreground text-sm'>Here&apos;s a quick overview of your account</p>
      </div>

      <Card className='shadow-none'>
        <CardContent className='px-0'>
          <div className='grid max-xl:divide-y xl:grid-cols-2 xl:divide-x'>
            {[stats.slice(0, 2), stats.slice(2)].map((group, groupIndex) => (
              <div key={groupIndex} className='grid max-sm:divide-y sm:grid-cols-2 sm:divide-x'>
                {group.map(stat => (
                  <div key={stat.label} className='flex items-center justify-between gap-4 p-5'>
                    <div>
                      <h4 className='text-foreground text-2xl font-medium'>{stat.value}</h4>
                      <p className='text-muted-foreground text-sm'>{stat.label}</p>
                    </div>
                    <div className='bg-muted flex size-10 shrink-0 items-center justify-center rounded-lg'>
                      {stat.icon}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className='flex flex-col gap-4'>
        <h2 className='text-base font-semibold'>Recent Activity</h2>
        <Card className='py-0'>
          <CardContent className='px-0'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Event</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className='text-right'>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentActivity.map(item => (
                  <TableRow key={item.event}>
                    <TableCell className='font-medium'>{item.event}</TableCell>
                    <TableCell className='text-muted-foreground'>{item.date}</TableCell>
                    <TableCell className='text-right'>
                      {item.status === 'Blocked' ? (
                        <Badge variant='destructive'>{item.status}</Badge>
                      ) : (
                        <Badge className={cn('rounded-sm', STATUS_CLASSNAME[item.status])}>{item.status}</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <div className='flex flex-col gap-4'>
        <div className='flex items-center justify-between'>
          <h2 className='text-base font-semibold'>Recent Transactions</h2>
          <Button variant='link' className='h-auto p-0' onClick={() => onNavigate('transactions')}>
            View All
          </Button>
        </div>
        <Card className='py-0'>
          <CardContent className='px-0'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className='text-right'>Amount</TableHead>
                  <TableHead className='text-right'>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentTransactions.map(item => (
                  <TableRow key={item.invoice}>
                    <TableCell className='font-medium'>{item.invoice}</TableCell>
                    <TableCell className='text-muted-foreground'>{item.date}</TableCell>
                    <TableCell className='text-right'>{item.amount}</TableCell>
                    <TableCell className='text-right'>
                      <Badge className={cn('rounded-sm', STATUS_CLASSNAME[item.status])}>{item.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Dashboard
