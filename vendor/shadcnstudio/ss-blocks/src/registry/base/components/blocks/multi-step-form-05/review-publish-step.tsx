'use client'

import { useState } from 'react'

import { format } from 'date-fns'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Progress } from '@/components/ui/progress'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import SideCard from '@/components/shadcn-studio/blocks/multi-step-form-05/side-card'
import type { ProductFormData, StepperType } from '@/components/shadcn-studio/blocks/multi-step-form-05/multi-step-form'

type ReviewPublishStepProps = {
  data: ProductFormData
  stepper: StepperType
  onReset: () => void
}

const SALES_CHANNELS = ['Online Store', 'Mobile App', 'Amazon', 'eBay']

const PRODUCT_TIPS_COPY =
  'Publishing high-quality products with clear descriptions and images increases visibility and conversions.'

const STOCK_STATUS_VARIANTS = {
  out_of_stock: { label: 'Out of Stock', variant: 'destructive' as const },
  low_stock: { label: 'Low Stock', variant: 'outline' as const },
  in_stock: { label: 'In Stock', variant: 'secondary' as const }
}

const ReviewPublishStep = ({ data, stepper, onReset }: ReviewPublishStepProps) => {
  const [isScheduledOpen, setIsScheduledOpen] = useState(false)
  const [isPublished, setIsPublished] = useState(false)
  const [publishTiming, setPublishTiming] = useState<ProductFormData['publishTiming']>(data.publishTiming)
  const [scheduledAt, setScheduledAt] = useState<Date | undefined>(data.scheduledAt)
  const [salesChannels, setSalesChannels] = useState<string[]>(data.salesChannels)

  const price = Number(data.price) || 0
  const unitCost = Number(data.unitCost) || 0
  const onHand = Number(data.onHand) || 0
  const reorderPoint = Number(data.reorderPoint) || 0

  const grossMarginPercent = price > 0 ? Math.round(((price - unitCost) / price) * 100) : 0
  const available = Math.max(onHand - 12, 0)

  const stockStatusKey = onHand === 0 ? 'out_of_stock' : onHand <= reorderPoint ? 'low_stock' : 'in_stock'
  const stockStatusBadge = STOCK_STATUS_VARIANTS[stockStatusKey]

  const publishLabel =
    publishTiming === 'scheduled'
      ? scheduledAt
        ? `Scheduled · ${format(scheduledAt, 'PP')}`
        : 'Scheduled'
      : 'Immediately'

  const checklist = [
    { label: 'Product details completed', done: Boolean(data.name) && Boolean(data.sku) },
    { label: 'Inventory and pricing set', done: price > 0 },
    { label: 'Media uploaded', done: Boolean(data.primaryImage) },
    { label: 'Category and tags added', done: Boolean(data.category) },
    { label: 'Preview looks good', done: true }
  ]

  const readyToPublish = checklist.every(item => item.done)
  const fullChecklist = [...checklist, { label: 'Ready to publish', done: readyToPublish }]
  const completedCount = fullChecklist.filter(item => item.done).length
  const totalCount = fullChecklist.length
  const pendingCount = totalCount - completedCount
  const readinessPercent = Math.round((completedCount / totalCount) * 100)

  const handlePublish = () => setIsPublished(true)

  if (isPublished) {
    return (
      <div className='flex flex-col items-center gap-6 py-12 text-center'>
        <div className='flex flex-col gap-1'>
          <h2 className='text-2xl font-semibold'>Product Published Successfully! 🎉</h2>
          <p className='text-muted-foreground'>
            {data.name || 'Your product'} is now {publishTiming === 'scheduled' ? 'scheduled to publish' : 'live'}.
          </p>
        </div>
        <Button onClick={onReset}>Create another product</Button>
      </div>
    )
  }

  return (
    <div className='space-y-6'>
      <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
        <Card>
          <CardHeader className='flex items-center justify-between'>
            <CardTitle>Product Details</CardTitle>
            <Button
              type='button'
              variant='link'
              size='sm'
              onClick={() => stepper.navigation.goTo('multi-step-5-product-details')}
            >
              Edit
            </Button>
          </CardHeader>
          <CardContent>
            <dl className='space-y-3 text-sm'>
              <div className='flex items-center justify-between gap-4'>
                <dt className='text-muted-foreground'>Product Name</dt>
                <dd className='truncate font-medium'>{data.name || '—'}</dd>
              </div>
              <div className='flex items-center justify-between gap-4'>
                <dt className='text-muted-foreground'>SKU</dt>
                <dd className='font-medium'>{data.sku || '—'}</dd>
              </div>
              <div className='flex items-center justify-between gap-4'>
                <dt className='text-muted-foreground'>Category</dt>
                <dd className='font-medium'>{data.category || '—'}</dd>
              </div>
              <div className='flex items-center justify-between gap-4'>
                <dt className='text-muted-foreground'>Brand/Vendor</dt>
                <dd className='font-medium'>{data.brand || '—'}</dd>
              </div>
              <div className='space-y-1'>
                <dt className='text-muted-foreground'>Tags</dt>
                <dd className='flex flex-wrap justify-end gap-1'>
                  {data.tags.length > 0 ? (
                    data.tags.map(tag => (
                      <Badge key={tag} variant='outline'>
                        {tag}
                      </Badge>
                    ))
                  ) : (
                    <span className='font-medium'>—</span>
                  )}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex items-center justify-between'>
            <CardTitle>Inventory & Pricing</CardTitle>
            <Button
              type='button'
              variant='link'
              size='sm'
              onClick={() => stepper.navigation.goTo('multi-step-5-inventory-pricing')}
            >
              Edit
            </Button>
          </CardHeader>
          <CardContent>
            <dl className='space-y-3 text-sm'>
              <div className='flex items-center justify-between gap-4'>
                <dt className='text-muted-foreground'>Price</dt>
                <dd className='font-medium'>${price.toFixed(2)}</dd>
              </div>
              <div className='flex items-center justify-between gap-4'>
                <dt className='text-muted-foreground'>Cost per Item</dt>
                <dd className='font-medium'>${unitCost.toFixed(2)}</dd>
              </div>
              <div className='flex items-center justify-between gap-4'>
                <dt className='text-muted-foreground'>Track Inventory</dt>
                <dd className='font-medium'>{data.trackInventory ? 'Yes' : 'No'}</dd>
              </div>
              <div className='flex items-center justify-between gap-4'>
                <dt className='text-muted-foreground'>Stock Quantity</dt>
                <dd className='font-medium'>{onHand}</dd>
              </div>
              <div className='flex items-center justify-between gap-4'>
                <dt className='text-muted-foreground'>Stock Status</dt>
                <dd>
                  <Badge variant={stockStatusBadge.variant}>{stockStatusBadge.label}</Badge>
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex items-center justify-between'>
            <CardTitle>Media & Organization</CardTitle>
            <Button
              type='button'
              variant='link'
              size='sm'
              onClick={() => stepper.navigation.goTo('multi-step-5-media-organization')}
            >
              Edit
            </Button>
          </CardHeader>
          <CardContent>
            <dl className='space-y-3 text-sm'>
              <div className='flex items-center justify-between gap-4'>
                <dt className='text-muted-foreground'>Images</dt>
                <dd className='font-medium'>{(data.primaryImage ? 1 : 0) + data.galleryImages.length}</dd>
              </div>
              <div className='flex items-center justify-between gap-4'>
                <dt className='text-muted-foreground'>Videos</dt>
                <dd className='font-medium'>{data.videoUrl ? 1 : 0}</dd>
              </div>
              <div className='flex items-center justify-between gap-4'>
                <dt className='text-muted-foreground'>Collections</dt>
                <dd className='font-medium'>{data.collections.length}</dd>
              </div>
              <div className='space-y-1'>
                <dt className='text-muted-foreground'>Tags</dt>
                <dd className='flex flex-wrap justify-end gap-1'>
                  {data.tags.length > 0 ? (
                    data.tags.map(tag => (
                      <Badge key={tag} variant='outline'>
                        {tag}
                      </Badge>
                    ))
                  ) : (
                    <span className='font-medium'>—</span>
                  )}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>

      <div className='grid grid-cols-1 items-start gap-4 xl:grid-cols-3'>
        <div className='grid grid-cols-1 gap-4 xl:col-span-2'>
          <Card>
            <CardHeader>
              <CardTitle>Publication Settings</CardTitle>
            </CardHeader>
            <CardContent className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4'>
              <Field className='sm:col-span-2'>
                <FieldLabel className='gap-0'>
                  Publish Timing <span className='text-destructive'>*</span>
                </FieldLabel>
                <RadioGroup
                  value={publishTiming}
                  onValueChange={value => setPublishTiming(value as ProductFormData['publishTiming'])}
                >
                  <FieldLabel htmlFor='multi-step-5-publish-now'>
                    <Field orientation='horizontal'>
                      <RadioGroupItem value='now' id='multi-step-5-publish-now' />
                      <div className='space-y-1'>
                        <p className='text-sm font-medium'>Publish now</p>
                        <FieldDescription>Make this product live immediately.</FieldDescription>
                      </div>
                    </Field>
                  </FieldLabel>
                  <FieldLabel htmlFor='multi-step-5-publish-scheduled'>
                    <Field orientation='horizontal'>
                      <RadioGroupItem value='scheduled' id='multi-step-5-publish-scheduled' />
                      <div className='space-y-1'>
                        <p className='text-sm font-medium'>Schedule for later</p>
                        <FieldDescription>Choose a future date to publish.</FieldDescription>
                      </div>
                    </Field>
                  </FieldLabel>
                </RadioGroup>

                {publishTiming === 'scheduled' && (
                  <Popover open={isScheduledOpen} onOpenChange={setIsScheduledOpen}>
                    <PopoverTrigger
                      render={
                        <Button
                          type='button'
                          variant='outline'
                          className={cn('w-full justify-start font-normal', !scheduledAt && 'text-muted-foreground')}
                        />
                      }
                    >
                      <IconPlaceholder
                        lucide='CalendarIcon'
                        tabler='IconCalendar'
                        hugeicons='Calendar04Icon'
                        phosphor='CalendarBlankIcon'
                        remixicon='RiCalendarLine'
                        className='mr-2 size-4'
                      />
                      {scheduledAt ? format(scheduledAt, 'PPP') : 'Select a publish date'}
                    </PopoverTrigger>
                    <PopoverContent className='w-auto p-0' align='start'>
                      <Calendar
                        mode='single'
                        selected={scheduledAt}
                        onSelect={date => {
                          setScheduledAt(date)
                          setIsScheduledOpen(false)
                        }}
                        disabled={{ before: new Date() }}
                        defaultMonth={scheduledAt}
                      />
                    </PopoverContent>
                  </Popover>
                )}
              </Field>

              <Field>
                <FieldLabel>Sales Channels</FieldLabel>
                <div className='space-y-3'>
                  {SALES_CHANNELS.map(channel => (
                    <FieldLabel key={channel} htmlFor={`multi-step-5-channel-${channel}`} className='font-normal'>
                      <Field orientation='horizontal'>
                        <Checkbox
                          id={`multi-step-5-channel-${channel}`}
                          checked={salesChannels.includes(channel)}
                          onCheckedChange={checked =>
                            setSalesChannels(prev =>
                              checked ? [...prev, channel] : prev.filter(item => item !== channel)
                            )
                          }
                        />
                        <span className='text-sm'>{channel}</span>
                      </Field>
                    </FieldLabel>
                  ))}
                </div>
              </Field>

              <Field>
                <FieldLabel className='gap-0'>
                  Visibility <span className='text-destructive'>*</span>
                </FieldLabel>
                <p className='text-sm font-medium capitalize'>{data.visibility}</p>
                <FieldDescription>Set from the Media & Organization step.</FieldDescription>
              </Field>
            </CardContent>
          </Card>

          <SideCard
            title='Product Preview'
            icon={
              <IconPlaceholder
                lucide='SparklesIcon'
                tabler='IconSparkles'
                hugeicons='SparklesIcon'
                phosphor='SparkleIcon'
                remixicon='RiSparkling2Line'
              />
            }
          >
            <div className='flex flex-col gap-5 sm:flex-row'>
              <div className='w-full shrink-0 space-y-2 sm:w-56'>
                {data.primaryImage ? (
                  <div className='aspect-square w-full overflow-hidden rounded-lg'>
                    <img src={data.primaryImage} alt={data.name || 'Product'} className='size-full object-cover' />
                  </div>
                ) : (
                  <div className='bg-muted flex aspect-square w-full items-center justify-center rounded-lg'>
                    <IconPlaceholder
                      lucide='PackageIcon'
                      tabler='IconPackage'
                      hugeicons='PackageIcon'
                      phosphor='PackageIcon'
                      remixicon='RiBox3Line'
                      className='text-muted-foreground size-8'
                    />
                  </div>
                )}
                {data.galleryImages.length > 0 && (
                  <div className='grid grid-cols-4 gap-2'>
                    {data.galleryImages.slice(0, 4).map((image, index) => (
                      <div key={image} className='aspect-square overflow-hidden rounded-md'>
                        <img
                          src={image}
                          alt={`${data.name || 'Product'} gallery ${index + 1}`}
                          className='size-full object-cover'
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className='min-w-0 flex-1 space-y-4'>
                <div className='flex items-start justify-between gap-3'>
                  <div className='min-w-0 space-y-1'>
                    <p className='truncate font-medium'>{data.name || 'Untitled product'}</p>
                    <p className='text-muted-foreground text-xs'>{data.sku || 'No SKU yet'}</p>
                  </div>
                  <Badge variant={stockStatusBadge.variant} className='shrink-0'>
                    {stockStatusBadge.label}
                  </Badge>
                </div>

                <div className='flex flex-wrap items-baseline gap-2'>
                  <span className='text-2xl font-semibold'>${price.toFixed(2)}</span>
                  {Number(data.compareAtPrice) > 0 && (
                    <span className='text-muted-foreground text-sm line-through'>
                      ${Number(data.compareAtPrice).toFixed(2)}
                    </span>
                  )}
                  {grossMarginPercent > 0 && <Badge variant='secondary'>{grossMarginPercent}% margin</Badge>}
                </div>

                {data.shortDescription && (
                  <p className='text-muted-foreground line-clamp-3 text-sm'>{data.shortDescription}</p>
                )}

                <div className='flex flex-wrap items-center gap-1.5'>
                  {data.category && <Badge variant='outline'>{data.category}</Badge>}
                  {data.brand && <Badge variant='outline'>{data.brand}</Badge>}
                  <Badge variant='secondary'>{available} in stock</Badge>
                  {data.tags.slice(0, 3).map(tag => (
                    <Badge key={tag} variant='outline'>
                      {tag}
                    </Badge>
                  ))}
                </div>

                <Separator />

                <dl className='grid grid-cols-2 gap-4 text-sm sm:grid-cols-3'>
                  <div className='space-y-1'>
                    <dt className='text-muted-foreground text-xs'>Visibility</dt>
                    <dd className='font-medium capitalize'>{data.visibility}</dd>
                  </div>
                  <div className='space-y-1'>
                    <dt className='text-muted-foreground text-xs'>Publishes</dt>
                    <dd className='font-medium'>{publishLabel}</dd>
                  </div>
                  <div className='min-w-0 space-y-1'>
                    <dt className='text-muted-foreground text-xs'>Sales Channels</dt>
                    <dd className='truncate font-medium'>{salesChannels.join(', ') || '—'}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </SideCard>
        </div>

        <div className='grid grid-cols-1 gap-4 lg:max-xl:grid-cols-3'>
          <SideCard
            title='Confirmation Checklist'
            icon={
              <IconPlaceholder
                lucide='ListChecksIcon'
                tabler='IconListCheck'
                hugeicons='ListChecks'
                phosphor='ListChecksIcon'
                remixicon='RiListCheck'
              />
            }
          >
            <ul className='space-y-2.5'>
              {fullChecklist.map(item => (
                <li key={item.label} className='flex items-center gap-2.5 text-sm'>
                  <span
                    className={cn(
                      'flex size-5 shrink-0 items-center justify-center rounded-full',
                      item.done ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {item.done ? (
                      <IconPlaceholder
                        lucide='CheckIcon'
                        tabler='IconCheck'
                        hugeicons='Tick02Icon'
                        phosphor='CheckIcon'
                        remixicon='RiCheckLine'
                        className='size-3'
                      />
                    ) : (
                      <IconPlaceholder
                        lucide='XIcon'
                        tabler='IconX'
                        hugeicons='Cancel01Icon'
                        phosphor='XIcon'
                        remixicon='RiCloseLine'
                        className='size-3'
                      />
                    )}
                  </span>
                  <span className={item.done ? 'font-medium' : 'text-muted-foreground'}>{item.label}</span>
                </li>
              ))}
            </ul>
          </SideCard>

          <SideCard
            title='Readiness Summary'
            icon={
              <IconPlaceholder
                lucide='ClipboardCheckIcon'
                tabler='IconClipboardCheck'
                hugeicons='TaskDone01Icon'
                phosphor='ChecksIcon'
                remixicon='RiListCheck2'
              />
            }
          >
            <div className='space-y-3'>
              <div className='flex items-baseline justify-between gap-2'>
                <p className='text-3xl font-bold'>
                  {completedCount}
                  <span className='text-muted-foreground text-lg font-medium'>/{totalCount}</span>
                </p>
                <span className='text-muted-foreground text-sm'>{readinessPercent}% ready</span>
              </div>
              <Progress value={readinessPercent} />
              {readyToPublish ? (
                <div className='space-y-1'>
                  <p className='text-sm font-medium'>All set to publish</p>
                  <p className='text-muted-foreground text-sm'>
                    Everything looks good. You&apos;re ready to share your product.
                  </p>
                </div>
              ) : (
                <div className='space-y-1'>
                  <p className='text-sm font-medium'>
                    {pendingCount} item{pendingCount === 1 ? '' : 's'} need attention
                  </p>
                  <p className='text-muted-foreground text-sm'>
                    Complete the unchecked items in the confirmation checklist to publish.
                  </p>
                </div>
              )}
            </div>
          </SideCard>

          <SideCard
            title='Product Tips'
            icon={
              <IconPlaceholder
                lucide='LightbulbIcon'
                tabler='IconBulb'
                hugeicons='BulbIcon'
                phosphor='LightbulbIcon'
                remixicon='RiLightbulbLine'
              />
            }
          >
            <p className='text-muted-foreground text-sm'>{PRODUCT_TIPS_COPY}</p>
          </SideCard>
        </div>
      </div>

      <div className='flex justify-between'>
        <Button type='button' variant='secondary' onClick={() => stepper.navigation.prev()}>
          <IconPlaceholder
            lucide='ArrowLeftIcon'
            tabler='IconArrowLeft'
            hugeicons='ArrowLeft02Icon'
            phosphor='ArrowLeftIcon'
            remixicon='RiArrowLeftLine'
          />
          Previous
        </Button>
        <Button type='button' onClick={handlePublish}>
          Publish product
          <IconPlaceholder
            lucide='ArrowRightIcon'
            tabler='IconArrowRight'
            hugeicons='ArrowRight02Icon'
            phosphor='ArrowRightIcon'
            remixicon='RiArrowRightLine'
          />
        </Button>
      </div>
    </div>
  )
}

export default ReviewPublishStep
