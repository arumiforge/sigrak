import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { CategoryBar } from '@/components/ui/category-bar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { cn } from '@/lib/utils'

const listItems = ['Export', 'Schedule', 'Refresh']

const invoices = [
  {
    date: 'Mar 26',
    description: 'Pro plan - monthly renewal',
    customer: 'Acme Corp',
    amount: 299,
    status: 'paid'
  },
  {
    date: 'Mar 26',
    description: 'Starter plan - monthly renewal',
    customer: 'Bright Labs',
    amount: 49,
    status: 'paid'
  },
  {
    date: 'Feb 26',
    description: 'Pro plan - refund',
    customer: 'Nova Systems',
    amount: -299,
    status: 'failed'
  },
  {
    date: 'Feb 26',
    description: 'Pro plan - monthly renewal',
    customer: 'Orbit Inc',
    amount: 299,
    status: 'paid'
  }
]

const billingData = [
  { label: 'ARPU', value: '$84', sub: 'Avg. revenue per user' },
  { label: 'Churn Rate', value: '2.4%', sub: 'Monthly churn' },
  { label: 'Upcoming Renewals', value: '142', sub: 'Next 30 days' },
  { label: 'LTV', value: '$3,500', sub: 'Lifetime value per customer' }
]

const SubscriptionBillingCard = ({ className }: { className?: string }) => {
  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader className='flex justify-between'>
        <div className='flex flex-col gap-1'>
          <span className='text-lg font-semibold'>Subscription Billing</span>
          <span className='text-muted-foreground text-sm'>Monitor your plans, revenue, and billing activity.</span>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant='ghost' size='icon' className='text-muted-foreground size-6 rounded-full'>
              <IconPlaceholder
                lucide='EllipsisVerticalIcon'
                tabler='IconDotsVertical'
                hugeicons='EllipsisVertical'
                phosphor='DotsThreeVerticalIcon'
                remixicon='RiMore2Line'
              />
              <span className='sr-only'>Menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end'>
            <DropdownMenuGroup>
              {listItems.map((item, index) => (
                <DropdownMenuItem key={index}>{item}</DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue='billing-summary' className='flex-1 gap-6'>
          <TabsList variant='line' className='w-full justify-start gap-0 rounded-none border-b p-0'>
            <TabsTrigger
              value='billing-summary'
              className='flex-0 rounded-none border-0 px-4 group-data-[orientation=horizontal]/tabs:after:bottom-0'
            >
              Billing Summary
            </TabsTrigger>
            <TabsTrigger
              value='plan-guide'
              className='flex-0 rounded-none border-0 px-4 group-data-[orientation=horizontal]/tabs:after:bottom-0'
            >
              Plan Guide
            </TabsTrigger>
          </TabsList>

          {/* Billing Summary content */}
          <TabsContent value='billing-summary' className='flex flex-col gap-6'>
            <div className='grid gap-6 lg:grid-cols-6'>
              <Card className='text-base shadow-none lg:col-span-4'>
                <CardContent className='flex flex-col gap-6'>
                  <div className='flex flex-col gap-1'>
                    <span className='text-muted-foreground text-sm'>Monthly Recurring Revenue</span>
                    <span className='text-3xl font-semibold'>$48,320</span>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <CategoryBar
                      values={[55, 30, 12, 3]}
                      colors={['bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-4']}
                      showLabels={false}
                    />
                    <ul className='flex gap-4 max-sm:flex-col sm:items-center'>
                      <li className='flex items-center gap-1.5 text-sm'>
                        <span className='bg-chart-1 size-3 rounded-xs' />
                        <span className='font-medium'>55%</span>
                        <span className='text-muted-foreground'>Pro</span>
                      </li>
                      <li className='flex items-center gap-1.5 text-sm'>
                        <span className='bg-chart-2 size-3 rounded-xs' />
                        <span className='font-medium'>30%</span>
                        <span className='text-muted-foreground'>Starter</span>
                      </li>
                      <li className='flex items-center gap-1.5 text-sm'>
                        <span className='bg-chart-3 size-3 rounded-xs' />
                        <span className='font-medium'>12%</span>
                        <span className='text-muted-foreground'>Free</span>
                      </li>
                      <li className='flex items-center gap-1.5 text-sm'>
                        <span className='bg-chart-4 size-3 rounded-xs' />
                        <span className='font-medium'>3%</span>
                        <span className='text-muted-foreground'>Cancelled</span>
                      </li>
                    </ul>
                  </div>
                  <Separator />
                  <div className='flex flex-col gap-3'>
                    <span className='font-medium'>14 renewals due this week</span>
                    <div className='bg-muted/90 group hover:bg-muted flex justify-between gap-2 rounded-sm p-3 transition-colors duration-300 max-sm:flex-col sm:items-center'>
                      <span className='text-muted-foreground text-sm'>
                        3 invoices pending payment - review before Mar 15.
                      </span>
                      <a href='#' className='flex items-center gap-2 text-sm text-sky-600 dark:text-sky-400'>
                        <span className='group-hover:underline'>View invoices</span>
                        <IconPlaceholder
                          lucide='SquareArrowOutUpRightIcon'
                          tabler='IconExternalLink'
                          hugeicons='Share05Icon'
                          phosphor='ArrowSquareOutIcon'
                          remixicon='RiExternalLinkLine'
                          className='size-4'
                        />
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className='h-max text-base shadow-none lg:col-span-2'>
                <CardContent className='space-y-6'>
                  <div className='flex flex-col text-sm'>
                    <span className='font-medium'>Need help?</span>
                    <span className='text-muted-foreground'>Contact your account manager</span>
                  </div>
                  <div className='flex items-center gap-3'>
                    <Avatar size='lg' className='after:border-0'>
                      <AvatarFallback className='text-sm'>SM</AvatarFallback>
                    </Avatar>
                    <div className='flex flex-col'>
                      <span className='font-medium'>Sara Mitchell</span>
                      <a href='mailto:sara.mitchell@example.com' className='text-sm text-sky-600 dark:text-sky-400'>
                        sara.mitchell@example.com
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className='flex flex-col gap-5'>
              <span className='text-base font-medium'>Recent Invoices</span>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className='w-25'>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead className='text-right'>Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map((invoice, index) => (
                    <TableRow key={index}>
                      <TableCell className='font-medium'>{invoice.date}</TableCell>
                      <TableCell>{invoice.description}</TableCell>
                      <TableCell>{invoice.customer}</TableCell>
                      <TableCell
                        className={cn(
                          'text-right',
                          invoice.amount > 0 ? 'text-green-600 dark:text-green-400' : 'text-destructive'
                        )}
                      >
                        {invoice.amount < 0 ? '-' : '+'}${Math.abs(invoice.amount)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value='plan-guide' className='flex flex-col gap-6 text-base'>
            {/* Overview */}
            <div className='flex flex-col gap-2'>
              <div className='flex items-center gap-2'>
                <IconPlaceholder
                  lucide='BookOpenIcon'
                  tabler='IconBook'
                  hugeicons='BookOpen01Icon'
                  phosphor='BookOpenIcon'
                  remixicon='RiBookOpenLine'
                  className='text-muted-foreground size-4'
                />
                <span className='font-medium'>How Subscription Billing Works</span>
              </div>
              <p className='text-muted-foreground text-sm leading-relaxed'>
                Subscription billing charges customers on a recurring schedule - monthly or annually. Revenue is
                recognized over the subscription period, making MRR and churn rate the key indicators of business
                health. Failed payments and involuntary churn are the most common sources of revenue loss.
              </p>
            </div>

            <Separator />

            {/* Key metrics */}
            <div className='flex flex-col gap-3'>
              <div className='flex items-center gap-2'>
                <IconPlaceholder
                  lucide='TrendingDownIcon'
                  tabler='IconTrendingDown'
                  hugeicons='TradeDownIcon'
                  phosphor='TrendDownIcon'
                  remixicon='RiArrowRightDownLongLine'
                  className='text-muted-foreground size-4'
                />
                <span className='font-medium'>Your Billing at a Glance</span>
              </div>
              <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
                {billingData.map(metric => (
                  <Card key={metric.label} className='shadow-none'>
                    <CardContent className='flex flex-col gap-0.5 px-4'>
                      <span className='text-muted-foreground text-sm'>{metric.label}</span>
                      <span className='text-xl font-semibold'>{metric.value}</span>
                      <span className='text-muted-foreground text-sm'>{metric.sub}</span>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <Separator />

            {/* Best practices + Common Pitfalls side by side */}
            <div className='grid gap-6 sm:grid-cols-2'>
              <div className='flex flex-col gap-3'>
                <div className='flex items-center gap-2'>
                  <IconPlaceholder
                    lucide='ShieldCheckIcon'
                    tabler='IconShieldCheck'
                    hugeicons='ShieldCheck'
                    phosphor='ShieldCheckIcon'
                    remixicon='RiShieldKeyholeLine'
                    className='size-4.5'
                  />
                  <span className='font-medium'>Retention Tips</span>
                </div>
                <ul className='flex flex-col gap-2.5'>
                  {[
                    'Send renewal reminders 7 days before the billing date.',
                    'Offer annual plans with a discount to reduce monthly churn.',
                    'Use dunning emails to recover failed payments automatically.',
                    'Provide a pause option as an alternative to cancellation.'
                  ].map((tip, i) => (
                    <li key={i} className='flex items-start gap-2 text-sm'>
                      <IconPlaceholder
                        lucide='CheckCircle2Icon'
                        tabler='IconCircleCheck'
                        hugeicons='CheckmarkCircle02Icon'
                        phosphor='CheckCircleIcon'
                        remixicon='RiCheckboxCircleLine'
                        className='mt-0.5 size-4 shrink-0 text-green-500'
                      />
                      <span className='text-muted-foreground'>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className='flex flex-col gap-3'>
                <div className='flex items-center gap-2'>
                  <IconPlaceholder
                    lucide='AlertCircleIcon'
                    tabler='IconExclamationCircle'
                    hugeicons='CircleAlert'
                    phosphor='WarningCircleIcon'
                    remixicon='RiErrorWarningLine'
                    className='size-4.5'
                  />
                  <span className='font-medium'>Common Billing Failures</span>
                </div>
                <ul className='flex flex-col gap-2.5'>
                  {[
                    'Expired cards are the #1 cause of involuntary churn - prompt users to update.',
                    'Insufficient funds failures spike at month-end; retry mid-month.',
                    'Missing VAT or tax IDs can cause invoice rejections for EU customers.',
                    'Ignoring failed webhook events leads to out-of-sync subscription states.'
                  ].map((warning, i) => (
                    <li key={i} className='flex items-start gap-2 text-sm'>
                      <IconPlaceholder
                        lucide='AlertCircleIcon'
                        tabler='IconExclamationCircle'
                        hugeicons='CircleAlert'
                        phosphor='WarningCircleIcon'
                        remixicon='RiErrorWarningLine'
                        className='mt-0.5 size-4 shrink-0 text-amber-500'
                      />
                      <span className='text-muted-foreground'>{warning}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

export default SubscriptionBillingCard
