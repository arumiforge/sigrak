'use client'

import { useState } from 'react'
import type { ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { cn } from '@/lib/utils'
import { MotionPreset } from '@/components/ui/motion-preset'

type PricingPlan = {
  id: string
  title: string
  icon: ReactElement
  price: number
  period: string
  description: string
  featuresHeader?: string
  bulletFeatures?: string[]
  checkFeatures: string[]
  isPopular?: boolean
  buttonLabel: string
  buttonVariant: 'solid' | 'soft'
}

const PricingCardContent = ({ plan }: { plan: PricingPlan }) => {
  const {
    title,
    icon,
    price,
    period,
    description,
    featuresHeader,
    bulletFeatures,
    checkFeatures,
    isPopular,
    buttonLabel,
    buttonVariant
  } = plan

  return (
    <CardContent className='flex flex-col items-start gap-6 xl:gap-8'>
      <div className='flex items-center gap-2.5'>
        <Button size='icon' variant='outline' className='hover:bg-card dark:hover:bg-card shadow-lg [&_svg]:size-4.5'>
          {icon}
        </Button>
        <h3 className='text-lg font-semibold'>{title}</h3>
        {isPopular && <Badge className='bg-primary/10 text-primary rounded-sm border-0'>Trending</Badge>}
      </div>

      <div>
        <div className='flex items-end gap-1'>
          <span className='text-5xl leading-15.5 font-bold'>${price}</span>
          <span className='text-muted-foreground text-lg'>{period}</span>
        </div>
        <p className='text-muted-foreground mt-2.5 text-sm'>{description}</p>
      </div>

      <div className='flex flex-1 flex-col gap-1.5'>
        {featuresHeader && <p className='text-foreground text-base'>{featuresHeader}</p>}

        {bulletFeatures?.map(feature => (
          <div key={feature} className='text-foreground flex items-center gap-2 py-1 text-base'>
            <span className='size-1 shrink-0 rounded-full bg-current' />
            <span>{feature}</span>
          </div>
        ))}

        {bulletFeatures && checkFeatures.length > 0 && <Separator />}

        {checkFeatures.map(feature => (
          <div key={feature} className='flex items-start gap-2 py-1 text-sm'>
            <IconPlaceholder
              lucide='CheckIcon'
              tabler='IconCheck'
              hugeicons='Tick02Icon'
              phosphor='CheckIcon'
              remixicon='RiCheckLine'
              className='my-auto size-3.5 shrink-0'
            />
            <p className='text-base'>{feature}</p>
          </div>
        ))}
      </div>

      <Button
        variant={buttonVariant === 'soft' ? 'default' : 'secondary'}
        size='lg'
        className={cn('gap-2', buttonVariant === 'solid' && 'bg-primary/10 text-primary hover:bg-primary/20')}
      >
        {buttonLabel}
        {buttonVariant === 'soft' && (
          <IconPlaceholder
            lucide='ArrowUpRightIcon'
            tabler='IconArrowUpRight'
            hugeicons='ArrowUpRight01Icon'
            phosphor='ArrowUpRightIcon'
            remixicon='RiArrowRightUpLine'
            className='size-3.5'
          />
        )}
      </Button>
    </CardContent>
  )
}

const Pricing = ({ individualPlans, teamPlans }: { individualPlans: PricingPlan[]; teamPlans: PricingPlan[] }) => {
  const [planType, setPlanType] = useState<'individual' | 'team'>('individual')

  const [featuredPlan, ...pairedPlans] = individualPlans

  return (
    <div className='overflow-hidden py-8 sm:py-10 lg:py-14'>
      <div className='mx-auto max-w-6xl space-y-8 px-4 text-center sm:px-6 lg:space-y-10 lg:px-8'>
        <MotionPreset fade blur slide={{ offset: 50 }} transition={{ duration: 0.5 }}>
          <h2 className='text-primary text-4xl leading-11 font-semibold sm:text-5xl'>Choose plan</h2>
          <p className='text-foreground mt-2 text-2xl font-semibold sm:text-3xl lg:text-4xl'>
            That&apos;s right for your growth
          </p>
        </MotionPreset>

        <MotionPreset fade blur slide={{ offset: 50 }} delay={0.2} transition={{ duration: 0.5 }}>
          <Tabs
            value={planType}
            onValueChange={value => setPlanType(value as 'individual' | 'team')}
            className='mx-auto w-fit'
          >
            <TabsList className='p-0.75'>
              <TabsTrigger
                value='individual'
                className='data-active:text-primary hover:data-active:text-primary h-full'
              >
                Individual
              </TabsTrigger>
              <TabsTrigger value='team' className='data-active:text-primary hover:data-active:text-primary h-full'>
                Team & Enterprise
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </MotionPreset>

        <MotionPreset fade blur slide={{ direction: 'down', offset: 50 }} delay={0.3} transition={{ duration: 0.5 }}>
          <div className='bg-muted mx-auto w-fit rounded-xl p-4 sm:p-6'>
            {planType === 'individual' ? (
              <div className='grid grid-cols-1 gap-4 text-left xl:grid-cols-3'>
                <Card className='bg-transparent shadow-none ring-0'>
                  <PricingCardContent plan={featuredPlan} />
                </Card>

                <Card className='gap-0 overflow-hidden ring-0 xl:col-span-2'>
                  <div className='grid grid-cols-1 max-xl:gap-8 xl:grid-cols-2'>
                    {pairedPlans.map(plan => (
                      <PricingCardContent key={plan.id} plan={plan} />
                    ))}
                  </div>
                </Card>
              </div>
            ) : (
              <Card className='mx-auto w-fit max-w-3xl overflow-hidden text-left ring-0'>
                <div className='grid grid-cols-1 max-xl:gap-8 lg:grid-cols-2'>
                  {teamPlans.map(plan => (
                    <PricingCardContent key={plan.id} plan={plan} />
                  ))}
                </div>
              </Card>
            )}
          </div>
        </MotionPreset>
      </div>
    </div>
  )
}

export default Pricing
