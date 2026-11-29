'use client'

import { useState } from 'react'
import type { ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { NumberTicker } from '@/components/ui/number-ticker'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { cn } from '@/lib/utils'

type PricingPlan = {
  id: string
  icon: ReactElement
  title: string
  monthlyPrice: number
  yearlyPrice: number
  buttonLabel: string
  isPopular?: boolean
}

type Discount = {
  label: string
  percentage: string
  description: string
}

type FeatureValue = string | boolean

type PricingFeature = {
  name: string
  values: FeatureValue[]
}

type PricingFeatureSection = {
  id: string
  icon: ReactElement
  category: string
  features: PricingFeature[]
}

type Props = {
  eyebrow: string
  title: string
  description: string
  discount: Discount
  plans: PricingPlan[]
  featureSections: PricingFeatureSection[]
  className?: string
}

const renderFeatureValue = (value: FeatureValue) => {
  if (typeof value === 'boolean') {
    return value ? (
      <div className='bg-primary/10 flex size-5.5 items-center justify-center rounded-full'>
        <IconPlaceholder
          lucide='CheckIcon'
          tabler='IconCheck'
          hugeicons='Tick02Icon'
          phosphor='CheckIcon'
          remixicon='RiCheckLine'
          className='text-primary size-3.5'
        />
      </div>
    ) : (
      <div className='bg-muted flex size-5.5 items-center justify-center rounded-full'>
        <IconPlaceholder
          lucide='MinusIcon'
          tabler='IconMinus'
          hugeicons='MinusSignIcon'
          phosphor='MinusIcon'
          remixicon='RiSubtractLine'
          className='text-muted-foreground size-3.5'
        />
      </div>
    )
  }

  return <span className='text-center text-sm font-medium'>{value}</span>
}

const PricingDetailsCard = ({ eyebrow, title, description, discount, plans, featureSections, className }: Props) => {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly')

  return (
    <div className={cn('mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-16 lg:px-8', className)}>
      <div className='space-y-4 text-center'>
        <p className='text-primary text-sm font-medium uppercase'>{eyebrow}</p>
        <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>{title}</h2>
        <p className='text-muted-foreground text-lg'>{description}</p>

        <div className='flex justify-center pt-2'>
          <Tabs value={billingPeriod} onValueChange={value => setBillingPeriod(value as 'monthly' | 'yearly')}>
            <TabsList className='p-0.75'>
              <TabsTrigger value='monthly'>Monthly</TabsTrigger>
              <TabsTrigger value='yearly'>Yearly</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      <ScrollArea className='w-full whitespace-nowrap'>
        <div className='min-w-255'>
          <div className='mt-13 grid grid-cols-4 gap-6'>
            <div className='flex flex-col justify-center gap-6 rounded-lg border border-dashed p-6'>
              <p className='text-2xl font-semibold uppercase'>{discount.label}</p>
              <div>
                <span className='text-destructive text-4xl font-bold lg:text-5xl xl:text-6xl'>
                  {discount.percentage}{' '}
                </span>
                <span className='text-xl font-medium'>OFF</span>
              </div>
              <p className='text-muted-foreground'>{discount.description}</p>
            </div>

            {plans.map(plan => (
              <Card
                key={plan.id}
                className={cn(
                  'bg-muted relative shadow-none ring-0',
                  plan.isPopular && 'bg-background border shadow-lg'
                )}
              >
                <CardContent className='flex flex-col gap-6'>
                  <div className={cn(plan.isPopular && 'flex items-start justify-between')}>
                    <Avatar className='size-12 rounded-md after:border-0'>
                      <AvatarFallback className={cn('rounded-md shadow-md', plan.isPopular ? 'bg-muted' : 'bg-card')}>
                        {plan.icon}
                      </AvatarFallback>
                    </Avatar>
                    {plan.isPopular && (
                      <Badge className='bg-destructive focus-visible:ring-destructive/20 [a&]:hover:bg-destructive/90 h-auto text-white'>
                        Trending
                      </Badge>
                    )}
                  </div>

                  <p className='text-xl font-semibold'>{plan.title}</p>

                  <div className='flex items-baseline'>
                    <span className='text-5xl font-bold'>
                      $<NumberTicker value={billingPeriod === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice} />
                    </span>
                    <span className='text-muted-foreground ml-1 text-base'>
                      /{billingPeriod === 'yearly' ? 'year' : 'month'}
                    </span>
                  </div>

                  <Button className='w-full'>{plan.buttonLabel}</Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className='mt-13 space-y-9'>
            {featureSections.map(section => (
              <div key={section.id} className='space-y-6'>
                <div className='flex items-center gap-2'>
                  <Avatar className='bg-primary/10 size-8.5 rounded-md border shadow-none after:border-0'>
                    <AvatarFallback className='text-foreground rounded-md [&>svg]:size-4.5'>
                      {section.icon}
                    </AvatarFallback>
                  </Avatar>
                  <p className='text-xl font-medium'>{section.category}</p>
                </div>

                <div className='rounded-lg border'>
                  {section.features.map((feature, featureIndex) => (
                    <div
                      key={feature.name}
                      className={cn('grid grid-cols-4', featureIndex !== section.features.length - 1 && 'border-b')}
                    >
                      <p className='text-muted-foreground px-4 py-3 text-sm whitespace-normal'>{feature.name}</p>
                      {feature.values.map((value, valueIndex) => (
                        <div key={valueIndex} className='flex items-center justify-center px-4 py-3'>
                          {renderFeatureValue(value)}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className='mt-2.5 grid grid-cols-4 gap-4'>
            <div />
            {plans.map(plan => (
              <div key={plan.id} className='px-3 py-4'>
                <Button className='w-full'>{plan.buttonLabel}</Button>
              </div>
            ))}
          </div>
        </div>

        <ScrollBar orientation='horizontal' className='pb-0' />
      </ScrollArea>
    </div>
  )
}

export default PricingDetailsCard
