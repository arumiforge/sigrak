import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { MotionPreset } from '@/components/ui/motion-preset'

import { cn } from '@/lib/utils'

type FeatureValue = boolean | string

type PricingDetailPlan = {
  name: string
  price: string
  period: string
  features: Record<string, FeatureValue>
  isPopular?: boolean
}

type PricingComponentProps = {
  plans: PricingDetailPlan[]
  featureKeys: string[]
  featureLabels: string[]
}

const PricingComponent = ({ plans, featureKeys, featureLabels }: PricingComponentProps) => {
  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='space-y-10 sm:space-y-12 lg:space-y-16'>
          <MotionPreset
            fade
            blur
            zoom={{ initialScale: 0.9 }}
            transition={{
              duration: 0.7,
              ease: 'easeOut'
            }}
          >
            <div className='flex flex-col items-center gap-4'>
              <Badge
                variant='ghost'
                className='text-primary hover:text-primary h-auto rounded-none p-0 text-sm leading-4 font-medium hover:bg-transparent'
              >
                PRICING DETAIL
              </Badge>
              <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>Choose your right plan!</h2>
              <p className='text-muted-foreground text-center text-xl font-normal'>
                Explore our plans and choose the one that best fits your needs and budget
              </p>
            </div>
          </MotionPreset>

          <MotionPreset
            fade
            blur
            slide={{ direction: 'up', offset: 40 }}
            delay={0.3}
            transition={{
              duration: 0.8,
              ease: 'easeOut'
            }}
          >
            <div className='w-full overflow-x-auto'>
              <div
                className='bg-background grid'
                style={{ gridTemplateColumns: '20rem 1fr', minWidth: `calc(20rem + ${plans.length * 13.25}rem)` }}
              >
                <div className='flex flex-col'>
                  <div className='border-border h-35 border-b' />

                  {featureLabels.map(feature => (
                    <div
                      key={feature}
                      className='border-border flex h-17 items-center border-b px-4 text-lg font-medium'
                    >
                      {feature}
                    </div>
                  ))}

                  <div className='h-17' />
                </div>

                <div
                  className='to-muted grid overflow-hidden rounded-md bg-linear-to-b from-transparent from-0% to-100%'
                  style={{ gridTemplateColumns: `repeat(${plans.length}, minmax(13.25rem, 1fr))` }}
                >
                  {plans.map(plan => {
                    const columnContent = (
                      <div className={cn('flex h-full flex-col', plan.isPopular && 'bg-card rounded-md')}>
                        <div
                          className={cn(
                            'border-border flex flex-col items-center justify-center gap-1.5 border-b p-3 text-center',
                            plan.isPopular ? 'h-34' : 'h-35'
                          )}
                        >
                          <h3 className='text-primary text-xl font-semibold'>{plan.name}</h3>
                          <span className='text-foreground text-3xl font-bold'>{plan.price}</span>
                          <span className='text-muted-foreground text-sm font-medium'>{plan.period}</span>
                        </div>
                        {featureKeys.map(featureKey => {
                          const value = plan.features[featureKey]

                          return (
                            <div
                              key={featureKey}
                              className='border-border flex h-17 items-center justify-center border-b px-4 text-center'
                            >
                              {typeof value === 'boolean' ? (
                                value ? (
                                  <IconPlaceholder
                                    lucide='CircleCheckIcon'
                                    tabler='IconCircleCheck'
                                    hugeicons='CheckmarkCircle02Icon'
                                    phosphor='CheckCircleIcon'
                                    remixicon='RiCheckboxCircleLine'
                                    className='text-muted-foreground size-7'
                                  />
                                ) : (
                                  <IconPlaceholder
                                    lucide='CircleMinusIcon'
                                    tabler='IconCircleMinus'
                                    hugeicons='MinusSignCircleIcon'
                                    phosphor='MinusCircleIcon'
                                    remixicon='RiIndeterminateCircleLine'
                                    className='text-muted-foreground size-7'
                                  />
                                )
                              ) : (
                                <span className='text-muted-foreground text-base'>{value}</span>
                              )}
                            </div>
                          )
                        })}
                        <div className={cn('flex items-center justify-center', plan.isPopular ? 'h-16' : 'h-17')}>
                          <Button
                            variant='ghost'
                            className='text-foreground hover:text-primary group gap-1 px-4 text-sm font-medium hover:bg-transparent'
                          >
                            Get started
                            <IconPlaceholder
                              lucide='ArrowRightIcon'
                              tabler='IconArrowRight'
                              hugeicons='ArrowRight02Icon'
                              phosphor='ArrowRightIcon'
                              remixicon='RiArrowRightLine'
                              className='size-4 transition-transform duration-300 group-hover:translate-x-1'
                            />
                          </Button>
                        </div>
                      </div>
                    )

                    if (plan.isPopular) {
                      return (
                        <div
                          key={plan.name}
                          className='from-secondary/20 to-primary/35 rounded-md bg-linear-to-b from-0% to-100% p-1'
                        >
                          {columnContent}
                        </div>
                      )
                    }

                    return <div key={plan.name}>{columnContent}</div>
                  })}
                </div>
              </div>
            </div>
          </MotionPreset>
        </div>
      </div>
    </section>
  )
}

export default PricingComponent
