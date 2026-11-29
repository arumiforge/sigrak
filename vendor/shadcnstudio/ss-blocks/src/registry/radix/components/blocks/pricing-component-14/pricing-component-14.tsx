import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

import { cn } from '@/lib/utils'
import { NumberTicker } from '@/components/ui/number-ticker'

type Plan = {
  name: string
  price: number
  suffix: string
  description: string
  features: string[]
  buttonText: string
  isPro?: boolean
}[]

const Pricing = ({ plans }: { plans: Plan }) => {
  return (
    <section className='bg-muted px-4 py-12 sm:px-6 lg:px-8 lg:py-24'>
      <header className='mx-auto mb-12 text-center lg:mb-24'>
        <p className='text-primary text-sm font-medium tracking-wide uppercase'>PRICING</p>
        <h2 className='text-foreground mt-4 text-4xl font-semibold'>Choose the right plan for you</h2>
        <p className='text-muted-foreground mt-4 text-xl'>
          Find the ideal plan that fits your budget and goals. Make informed choices with ease.
        </p>
      </header>

      <div className='flex flex-col items-center justify-center gap-6 md:flex-row md:gap-0'>
        {plans.map((plan, index) => (
          <Card
            key={index}
            className={cn('py-8', {
              'shadow-none': !plan.isPro,
              'bg-primary border-none shadow-xl md:-ml-4': plan.isPro
            })}
          >
            <CardContent className='flex max-w-lg flex-col gap-6 px-8'>
              <div className='gap-4'>
                <h3 className={cn('mb-2 text-3xl font-semibold', { 'text-primary-foreground': plan.isPro })}>
                  {plan.name}
                </h3>
                <div className='flex gap-1'>
                  <span className={cn('text-lg font-medium', { 'text-primary-foreground': plan.isPro })}>$</span>
                  <span className={cn('text-5xl font-bold', { 'text-primary-foreground': plan.isPro })}>
                    <NumberTicker startValue={0} value={plan.price} />
                  </span>
                  {plan.suffix && (
                    <span className={cn('self-end text-lg', { 'text-primary-foreground': plan.isPro })}>
                      {plan.suffix}
                    </span>
                  )}
                </div>
                <p className={cn('text-muted-foreground mt-4 text-base', { 'text-primary-foreground': plan.isPro })}>
                  {plan.description}
                </p>
              </div>

              <ul className='flex flex-col gap-4.5'>
                {plan.features.map((feature, i) => (
                  <li key={i} className='flex items-center gap-2 text-base'>
                    <IconPlaceholder
                      lucide='CheckIcon'
                      tabler='IconCheck'
                      hugeicons='Tick02Icon'
                      phosphor='CheckIcon'
                      remixicon='RiCheckLine'
                      className={cn('size-3.5', { 'text-primary-foreground': plan.isPro })}
                    />
                    <span className={cn({ 'text-primary-foreground': plan.isPro })}>{feature}</span>
                  </li>
                ))}
              </ul>

              <Button variant={plan.isPro ? 'secondary' : 'outline'} size='lg' className='w-full'>
                {plan.buttonText}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}

export default Pricing
