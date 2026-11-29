import type { ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

type Features = {
  icon: ReactElement
  title: string
  description: string
}[]

type PlanFeature = string[][]

const Pricing = ({ features, planFeatures }: { features: Features; planFeatures: PlanFeature }) => {
  return (
    <div className='bg-muted py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='flex gap-16 max-lg:flex-col md:gap-20 lg:gap-28'>
          <div className='flex-1 shrink-0 space-y-12 xl:min-w-121.5'>
            <div className='flex flex-col gap-4'>
              <Badge variant='outline' className='h-auto text-sm font-normal'>
                Pricing detail
              </Badge>
              <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>Access All Features</h2>
              <p className='text-muted-foreground text-xl'>
                Insight provides you with the tools & resources you need to build a stunning e-commerce site, portfolio,
                or dashboard for your business.
              </p>
            </div>

            <div className='space-y-8'>
              {features.map((feature, index) => (
                <div key={index} className='flex items-start gap-4 [&>svg]:size-6.5 [&>svg]:shrink-0'>
                  {feature.icon}
                  <p>
                    <span className='font-semibold'>{feature.title}</span> {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <Card className='h-fit border-none shadow-lg xl:grow'>
            <CardContent>
              <div className='mb-1 flex flex-wrap items-center gap-4'>
                <div className='flex-1 space-y-2'>
                  <h3 className='text-3xl font-semibold text-nowrap'>Pro Plan</h3>
                  <p className='text-muted-foreground text-base'>per user, billed annually</p>
                </div>
                <div className='flex items-baseline gap-1'>
                  <span className='text-muted-foreground mb-auto text-lg font-medium'>$</span>
                  <span className='text-6xl font-bold'>49</span>
                  <span className='text-muted-foreground text-lg font-medium'>/month</span>
                </div>
              </div>
              <Separator />
            </CardContent>
            <CardContent>
              <div className='space-y-4'>
                <h6 className='text-muted-foreground text-sm'>EVERYTHING IN FREE, PLUS</h6>
                <div className='flex gap-x-6 gap-y-2 max-xl:flex-col sm:max-lg:flex-row'>
                  {planFeatures.map((column, columnIndex) => (
                    <ul key={columnIndex} className='flex-1 space-y-2'>
                      {column.map((feature, index) => (
                        <li key={index} className='flex items-start gap-3 py-1 text-base font-medium'>
                          <IconPlaceholder
                            lucide='CircleCheckIcon'
                            tabler='IconCircleCheck'
                            hugeicons='CheckmarkCircle02Icon'
                            phosphor='CheckCircleIcon'
                            remixicon='RiCheckboxCircleLine'
                            className='text-primary mt-1 size-4 shrink-0'
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  ))}
                </div>
              </div>
            </CardContent>
            <CardContent>
              <Button className='w-full' size='lg'>
                Start 14 days free trial
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default Pricing
