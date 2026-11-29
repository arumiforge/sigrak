import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

import { cn } from '@/lib/utils'

type Plans = {
  name: string
  price: string
  buttonText: string
  description: string
  features: {
    title: string
    description: string
    available: boolean
  }[]
  isPopular?: boolean
  highlight?: boolean
}[]

const Pricing = ({ plans }: { plans: Plans }) => {
  return (
    <div className='bg-muted py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl space-y-12 px-4 sm:space-y-16 sm:px-6 lg:space-y-24 lg:px-8'>
        <div className='flex flex-col items-center gap-4 text-center'>
          <p className='text-primary text-sm font-medium tracking-wide uppercase'>Pricing Details</p>
          <h2 className='text-2xl font-semibold sm:text-3xl lg:text-4xl'>Pay only for what suits you</h2>
          <p className='text-muted-foreground text-xl'>Join a community of innovative businesses.</p>
        </div>

        <div className='grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-6'>
          {plans.map((plan, index) => (
            <div key={index} className='flex flex-col gap-4'>
              <Card className={cn('relative overflow-hidden border-none', { 'bg-primary': plan.highlight })}>
                <CardContent className='flex flex-col gap-6'>
                  <div className='flex flex-col gap-4'>
                    <h3 className={cn('text-3xl font-semibold', { 'text-primary-foreground': plan.highlight })}>
                      {plan.name}
                    </h3>
                    {plan.price === 'Custom' ? (
                      <span className={cn('text-5xl font-bold', { 'text-primary-foreground': plan.highlight })}>
                        {plan.price}
                      </span>
                    ) : (
                      <div className='flex gap-1'>
                        <span className='text-muted-foreground text-lg font-medium'>$</span>
                        <span className={cn('text-5xl font-bold', { 'text-primary-foreground': plan.highlight })}>
                          {plan.price}
                        </span>
                      </div>
                    )}
                    <p
                      className={cn('text-base', {
                        'text-primary-foreground': plan.highlight,
                        'text-muted-foreground': !plan.highlight
                      })}
                    >
                      {plan.description}
                    </p>
                  </div>
                  <Button variant={plan.isPopular ? 'default' : 'secondary'} size='lg' className='w-full rounded-full'>
                    {plan.buttonText}
                  </Button>
                </CardContent>

                <svg
                  xmlns='http://www.w3.org/2000/svg'
                  width='99'
                  height='88'
                  viewBox='0 0 99 88'
                  fill='none'
                  className='absolute top-0 right-0'
                >
                  <path
                    d='M0.175781 2.13478C0.175781 -2.2835 3.7575 -5.86523 8.17578 -5.86523H69.3922C73.8104 -5.86523 77.3922 -2.28351 77.3922 2.13477V79.1935C77.3922 83.6117 73.8105 87.1935 69.3922 87.1935H8.17579C3.75751 87.1935 0.175781 83.6117 0.175781 79.1935V2.13478Z'
                    fill={plan.highlight ? 'var(--background)' : 'var(--primary)'}
                    fillOpacity={plan.highlight ? '0.04' : '0.1'}
                  />
                  <path
                    d='M35.3594 -13.1953C35.3594 -17.6136 38.9411 -21.1953 43.3594 -21.1953H104.576C108.994 -21.1953 112.576 -17.6136 112.576 -13.1953V63.8634C112.576 68.2816 108.994 71.8634 104.576 71.8634H43.3594C38.9411 71.8634 35.3594 68.2817 35.3594 63.8634V-13.1953Z'
                    fill={plan.highlight ? 'var(--background)' : 'var(--primary)'}
                    fillOpacity={plan.highlight ? '0.07' : '0.1'}
                  />
                </svg>
              </Card>

              <div className='flex flex-col gap-4'>
                {plan.features.map((feature, i) => (
                  <div key={i}>
                    <div className='flex items-start gap-2 px-1 py-1'>
                      {feature.available ? (
                        <IconPlaceholder
                          lucide='CheckIcon'
                          tabler='IconCheck'
                          hugeicons='Tick02Icon'
                          phosphor='CheckIcon'
                          remixicon='RiCheckLine'
                          className='mt-0.5 size-5 shrink-0'
                        />
                      ) : (
                        <IconPlaceholder
                          lucide='XIcon'
                          tabler='IconX'
                          hugeicons='Cancel01Icon'
                          phosphor='XIcon'
                          remixicon='RiCloseLine'
                          className='mt-0.5 size-5 shrink-0'
                        />
                      )}
                      <div>
                        <span className='text-base font-semibold'>{feature.title}: </span>
                        <span className='text-base'>{feature.description}</span>
                      </div>
                    </div>
                    {i < plan.features.length - 1 && <Separator className='bg-border mt-4' />}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Pricing
