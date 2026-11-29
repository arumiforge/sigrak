'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Rating } from '@/components/ui/rating'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Timeline,
  TimelineContent,
  TimelineDot,
  TimelineHeading,
  TimelineItem,
  TimelineLine
} from '@/components/ui/timeline'

// Util Imports
import { cn } from '@/lib/utils'

// Type Imports
type OrderSummaryItem = {
  id: string
  brand: string
  name: string
  variant: string
  image: string
  price: number
  quantity: number
  rating: number
}

type TrackingEvent = {
  id: string
  title: string
  time: string
  description: string
}

// Props
type OrderSummaryProps = {
  className?: string
  orderNumber: string
  deliveredOn: string
  destination: string
  customerEmail: string
  paymentLabel: string
  items: OrderSummaryItem[]
  shipping: number
  promo: { code: string; rate: number }
  taxRate: number
  carrier: string
  trackingNumber: string
  tracking: TrackingEvent[]
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)

const OrderSummary = ({
  className,
  orderNumber,
  deliveredOn,
  destination,
  customerEmail,
  paymentLabel,
  items,
  shipping,
  promo,
  taxRate,
  carrier,
  trackingNumber,
  tracking
}: OrderSummaryProps) => {
  // States
  const [ratings, setRatings] = useState<Record<string, number>>(() =>
    Object.fromEntries(items.map(item => [item.id, item.rating]))
  )

  const [savedIds, setSavedIds] = useState<string[]>([])
  const [addedIds, setAddedIds] = useState<string[]>([])

  // Vars
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0)
  const discount = subtotal * promo.rate
  const tax = (subtotal - discount + shipping) * taxRate
  const total = subtotal - discount + shipping + tax
  const itemCount = items.reduce((count, item) => count + item.quantity, 0)
  const reviewedCount = Object.values(ratings).filter(value => value > 0).length
  const allAdded = addedIds.length === items.length

  const toggleId = (id: string, setIds: typeof setSavedIds) =>
    setIds(current => (current.includes(id) ? current.filter(value => value !== id) : [...current, id]))

  const handleReorderAll = () => setAddedIds(allAdded ? [] : items.map(item => item.id))

  return (
    <section className={cn('bg-muted py-8 sm:py-16 lg:py-24', className)}>
      <div className='mx-auto flex max-w-3xl flex-col gap-4 px-4 sm:px-6 lg:px-8'>
        <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
          <div className='flex items-center gap-3'>
            <div className='bg-primary text-primary-foreground flex size-10 shrink-0 items-center justify-center rounded-lg'>
              <IconPlaceholder
                lucide='ShoppingBagIcon'
                tabler='IconShoppingBag'
                hugeicons='ShoppingBag03Icon'
                phosphor='ShoppingBagOpenIcon'
                remixicon='RiShoppingBag3Line'
                className='size-5'
              />
            </div>
            <div className='flex flex-col'>
              <span className='text-lg font-semibold'>Your order has arrived</span>
              <span className='text-muted-foreground text-sm'>Rate your items, save favorites or buy them again</span>
            </div>
          </div>
          <Button>
            <IconPlaceholder
              lucide='DownloadIcon'
              tabler='IconDownload'
              hugeicons='Download01Icon'
              phosphor='DownloadSimpleIcon'
              remixicon='RiDownload2Line'
              className='size-4'
            />
            Download invoice
          </Button>
        </div>

        <Card>
          <CardContent className='gap-0 space-y-6'>
            <div className='flex flex-wrap items-start justify-between gap-4'>
              <div className='flex items-center gap-4'>
                <div className='flex size-12 shrink-0 items-center justify-center rounded-full bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'>
                  <IconPlaceholder
                    lucide='PackageCheckIcon'
                    tabler='IconPackage'
                    hugeicons='PackageDeliveredIcon'
                    phosphor='PackageIcon'
                    remixicon='RiInboxLine'
                    className='size-6'
                  />
                </div>
                <div className='space-y-0.5'>
                  <h2 className='text-xl font-semibold tracking-tight sm:text-2xl'>Order {orderNumber}</h2>
                  <p className='text-muted-foreground text-sm'>
                    Delivered {deliveredOn} · {destination}
                  </p>
                </div>
              </div>
              <Badge
                variant='secondary'
                className='bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'
              >
                <IconPlaceholder
                  lucide='CircleCheckIcon'
                  tabler='IconCircleCheck'
                  hugeicons='CheckmarkCircle02Icon'
                  phosphor='CheckCircleIcon'
                  remixicon='RiCheckboxCircleLine'
                  className='size-3.5'
                />
                Delivered
              </Badge>
            </div>

            <div className='grid gap-3 sm:grid-cols-3'>
              <Card size='sm' className='p-4'>
                <p className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>Total paid</p>
                <p className='mt-1 text-2xl font-semibold tabular-nums'>{formatCurrency(total)}</p>
              </Card>
              <Card size='sm' className='p-4'>
                <p className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>Items</p>
                <p className='mt-1 text-2xl font-semibold tabular-nums'>{itemCount}</p>
              </Card>
              <Card size='sm' className='p-4'>
                <p className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>Paid with</p>
                <p className='mt-2 text-sm font-medium'>{paymentLabel}</p>
              </Card>
            </div>

            <p className='text-muted-foreground flex items-center gap-2 text-sm'>
              <IconPlaceholder
                lucide='MailIcon'
                tabler='IconMail'
                hugeicons='MailIcon'
                phosphor='EnvelopeIcon'
                remixicon='RiMailLine'
                className='size-4 shrink-0'
              />
              <span>
                Receipt sent to <span className='text-foreground font-medium'>{customerEmail}</span>
              </span>
            </p>
          </CardContent>
        </Card>

        <Card className='gap-0 overflow-hidden py-0'>
          <Tabs defaultValue='items' className='gap-0'>
            <div className='flex flex-wrap items-center justify-between gap-3 border-b px-6 py-3'>
              <TabsList variant='line'>
                <TabsTrigger value='items'>Items ({items.length})</TabsTrigger>
                <TabsTrigger value='tracking'>Tracking</TabsTrigger>
              </TabsList>
              <p className='text-muted-foreground text-sm'>
                {reviewedCount} of {items.length} reviewed
              </p>
            </div>

            <TabsContent value='items'>
              <ul className='divide-y px-6'>
                {items.map(item => {
                  const isAdded = addedIds.includes(item.id)
                  const isSaved = savedIds.includes(item.id)

                  return (
                    <li key={item.id} className='flex gap-4 py-5'>
                      <div className='bg-muted size-20 shrink-0 overflow-hidden rounded-lg'>
                        <img src={item.image} alt={item.name} className='size-full object-cover' />
                      </div>
                      <div className='flex min-w-0 flex-1 flex-col gap-3'>
                        <div className='flex justify-between gap-4'>
                          <div className='min-w-0'>
                            <p className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>
                              {item.brand}
                            </p>
                            <p className='truncate font-medium'>{item.name}</p>
                            <p className='text-muted-foreground text-sm'>
                              {item.variant} · Qty {item.quantity}
                            </p>
                          </div>
                          <div className='text-right'>
                            <p className='font-semibold tabular-nums'>{formatCurrency(item.price * item.quantity)}</p>
                            {item.quantity > 1 && (
                              <p className='text-muted-foreground text-xs tabular-nums'>
                                {formatCurrency(item.price)} each
                              </p>
                            )}
                          </div>
                        </div>
                        <div className='flex flex-wrap items-center gap-x-4 gap-y-2'>
                          <div className='flex items-center gap-2'>
                            <Rating
                              value={ratings[item.id]}
                              size={16}
                              variant='yellow'
                              onValueChange={value => setRatings(current => ({ ...current, [item.id]: value }))}
                            />
                            <span className='text-muted-foreground text-xs'>
                              {ratings[item.id] > 0 ? `${ratings[item.id]} / 5` : 'Tap to rate'}
                            </span>
                          </div>
                          <div className='flex items-center gap-2 sm:ml-auto'>
                            <Button
                              variant={isAdded ? 'secondary' : 'outline'}
                              size='sm'
                              onClick={() => toggleId(item.id, setAddedIds)}
                            >
                              {isAdded ? (
                                <IconPlaceholder
                                  lucide='CheckIcon'
                                  tabler='IconCheck'
                                  hugeicons='Tick02Icon'
                                  phosphor='CheckIcon'
                                  remixicon='RiCheckLine'
                                  className='size-4'
                                />
                              ) : (
                                <IconPlaceholder
                                  lucide='ShoppingBagIcon'
                                  tabler='IconShoppingBag'
                                  hugeicons='ShoppingBag03Icon'
                                  phosphor='ShoppingBagOpenIcon'
                                  remixicon='RiShoppingBag3Line'
                                  className='size-4'
                                />
                              )}
                              {isAdded ? 'Added to bag' : 'Buy again'}
                            </Button>
                            <Button
                              variant={isSaved ? 'secondary' : 'ghost'}
                              size='icon-sm'
                              aria-label={isSaved ? `Remove ${item.name} from saved` : `Save ${item.name}`}
                              aria-pressed={isSaved}
                              onClick={() => toggleId(item.id, setSavedIds)}
                            >
                              <IconPlaceholder
                                lucide='HeartIcon'
                                tabler='IconHeart'
                                hugeicons='FavouriteIcon'
                                phosphor='HeartIcon'
                                remixicon='RiHeartLine'
                                className={cn('size-4', isSaved && 'fill-destructive text-destructive')}
                              />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </TabsContent>

            <TabsContent value='tracking' className='space-y-4 p-6'>
              <div className='flex flex-wrap items-center justify-between gap-2 text-sm'>
                <p className='font-medium'>{carrier}</p>
                <p className='text-muted-foreground font-mono'>{trackingNumber}</p>
              </div>
              <Timeline>
                {tracking.map((event, index) => (
                  <TimelineItem key={event.id} status='done' className='gap-x-4'>
                    <TimelineDot status='done' />
                    {index < tracking.length - 1 && <TimelineLine done />}
                    <TimelineHeading className='flex w-full justify-between text-wrap max-sm:flex-col-reverse sm:items-center'>
                      <span>{event.title}</span>
                      <span className='text-muted-foreground text-sm font-normal'>{event.time}</span>
                    </TimelineHeading>
                    <TimelineContent className='text-muted-foreground'>{event.description}</TimelineContent>
                  </TimelineItem>
                ))}
              </Timeline>
            </TabsContent>
          </Tabs>

          <Separator />

          <Collapsible className='bg-muted/40'>
            <div className='flex items-center justify-between gap-4 px-6 py-4'>
              <CollapsibleTrigger className='group flex items-center gap-2 text-sm font-medium'>
                Price breakdown
                <IconPlaceholder
                  lucide='ChevronDownIcon'
                  tabler='IconChevronDown'
                  hugeicons='ArrowDown01Icon'
                  phosphor='CaretDownIcon'
                  remixicon='RiArrowDownSLine'
                  className='size-4 transition-transform group-aria-expanded:rotate-180'
                />
              </CollapsibleTrigger>
              <p className='text-sm'>
                <span className='text-muted-foreground'>Total </span>
                <span className='text-base font-semibold tabular-nums'>{formatCurrency(total)}</span>
              </p>
            </div>
            <CollapsibleContent>
              <dl className='mx-6 mb-4 space-y-2.5 border-t pt-4 text-sm'>
                <div className='flex justify-between'>
                  <dt className='text-muted-foreground'>Subtotal</dt>
                  <dd className='tabular-nums'>{formatCurrency(subtotal)}</dd>
                </div>
                <div className='flex justify-between'>
                  <dt className='text-muted-foreground'>Shipping</dt>
                  <dd className='tabular-nums'>{formatCurrency(shipping)}</dd>
                </div>
                <div className='flex justify-between'>
                  <dt className='text-muted-foreground flex items-center gap-2'>
                    Discount <Badge variant='outline'>{promo.code}</Badge>
                  </dt>
                  <dd className='text-green-600 tabular-nums dark:text-green-400'>-{formatCurrency(discount)}</dd>
                </div>
                <div className='flex justify-between'>
                  <dt className='text-muted-foreground'>Estimated tax</dt>
                  <dd className='tabular-nums'>{formatCurrency(tax)}</dd>
                </div>
              </dl>
            </CollapsibleContent>
          </Collapsible>
        </Card>

        <Card>
          <CardContent className='flex flex-row flex-wrap items-center justify-between gap-4'>
            <div className='flex items-center gap-3'>
              <IconPlaceholder
                lucide='TruckIcon'
                tabler='IconTruck'
                hugeicons='TruckIcon'
                phosphor='TruckIcon'
                remixicon='RiTruckLine'
                className='text-muted-foreground size-5'
              />
              <div className='text-sm'>
                <p className='font-medium'>
                  {carrier} · {trackingNumber}
                </p>
                <p className='text-muted-foreground'>Delivered {deliveredOn}</p>
              </div>
            </div>
            <div className='flex items-center gap-2'>
              <Button variant='outline' onClick={handleReorderAll}>
                {allAdded ? (
                  <IconPlaceholder
                    lucide='CheckIcon'
                    tabler='IconCheck'
                    hugeicons='Tick02Icon'
                    phosphor='CheckIcon'
                    remixicon='RiCheckLine'
                    className='size-4'
                  />
                ) : (
                  <IconPlaceholder
                    lucide='RotateCcwIcon'
                    tabler='IconRotate'
                    hugeicons='RefreshIcon'
                    phosphor='ArrowCounterClockwiseIcon'
                    remixicon='RiResetLeftLine'
                    className='size-4'
                  />
                )}
                {allAdded ? 'All items added' : 'Reorder all'}
              </Button>
              <Button variant='ghost'>
                <IconPlaceholder
                  lucide='LifeBuoyIcon'
                  tabler='IconLifebuoy'
                  hugeicons='HelpCircleIcon'
                  phosphor='LifebuoyIcon'
                  remixicon='RiCustomerServiceLine'
                  className='size-4'
                />
                Get help
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}

export default OrderSummary
