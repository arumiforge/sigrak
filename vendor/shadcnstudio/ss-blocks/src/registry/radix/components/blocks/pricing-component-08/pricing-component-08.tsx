'use client'

import { useEffect } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

import { cn } from '@/lib/utils'

type PricingPlans = {
  name: string
  price: number
  description: string
  buttonText: string
  features: string[]
}[]

const Pricing = ({ pricingPlans }: { pricingPlans: PricingPlans }) => {
  useEffect(() => {
    const all = document.querySelectorAll('.card')

    const handleMouseMove = (ev: MouseEvent) => {
      all.forEach(e => {
        const blob = e.querySelector('.blob') as HTMLElement
        const fblob = e.querySelector('.fake-blob') as HTMLElement

        if (!blob || !fblob) return

        const rec = fblob.getBoundingClientRect()

        blob.style.opacity = '0.8'

        blob.animate(
          [
            {
              transform: `translate(${
                ev.clientX - rec.left - 24 - rec.width / 2
              }px, ${ev.clientY - rec.top - 24 - rec.height / 2}px)`
            }
          ],
          {
            duration: 300,
            fill: 'forwards'
          }
        )
      })
    }

    window.addEventListener('mousemove', handleMouseMove)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
    }
  }, [])

  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl space-y-12 px-4 sm:space-y-16 sm:px-6 lg:space-y-24 lg:px-8'>
        <div className='flex flex-col items-center gap-4'>
          <div className='flex flex-col gap-0.5 text-center'>
            <h2 className='text-2xl font-semibold sm:text-3xl lg:text-4xl'>Pricing Details</h2>
            <Separator className='bg-primary h-px' />
          </div>
          <p className='text-muted-foreground text-center text-xl font-normal'>
            A Comprehensive Breakdown of Our Pricing Plans to Help You Make the Best Choice!
          </p>
        </div>

        <div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'>
          {pricingPlans.map((plan, index) => {
            // Conditionally set the button variant based on the plan
            const buttonVariant = plan.name === 'Professional' ? 'default' : 'outline'

            return (
              <div
                className={cn(
                  'bg-foreground/10 card group relative h-full overflow-hidden rounded-xl p-px transition-all duration-300 ease-in-out max-lg:last:col-span-full',
                  { 'p-0': plan.name === 'Professional' }
                )}
                key={index}
              >
                <Card
                  className={cn(
                    'group-hover:bg-card/90 h-full rounded-xl shadow-none transition-all duration-300 ease-in-out',
                    {
                      'border-primary border-2': plan.name === 'Professional'
                    }
                  )}
                >
                  <CardContent>
                    <h3 className='text-3xl font-semibold'>{plan.name}</h3>
                  </CardContent>
                  <CardContent>
                    <div className='flex gap-0.5'>
                      <span className='text-muted-foreground text-lg font-medium'>$</span>
                      <span className='text-6xl font-bold'>{plan.price}</span>
                      <span className='text-muted-foreground self-end text-lg font-normal'>/month</span>
                    </div>
                  </CardContent>
                  <CardContent>
                    <p className='text-base font-normal'>{plan.description}</p>
                  </CardContent>
                  <CardContent>
                    <Button size='lg' className='border-primary w-full' variant={buttonVariant}>
                      {plan.buttonText}
                    </Button>
                  </CardContent>
                  <CardContent>
                    <div className='flex flex-col gap-1.5'>
                      {plan.features.map((feature, idx) => (
                        <div key={idx} className='flex items-center gap-2 py-1'>
                          <IconPlaceholder
                            lucide='CircleIcon'
                            tabler='IconCircle'
                            hugeicons='CircleIcon'
                            phosphor='CircleIcon'
                            remixicon='RiCircleLine'
                            className='size-3'
                          />
                          <span className='text-base font-normal'>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
                <div className='blob bg-primary absolute top-0 left-0 -z-1 size-62.5 rounded-full opacity-0 blur-2xl transition-all duration-300 ease-in-out' />
                <div className='fake-blob absolute top-0 left-0 -z-1 [display:hidden] size-40 rounded-full' />
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default Pricing
