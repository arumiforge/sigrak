import type { ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

type Features = {
  icon: ReactElement
  title: string
  description: string
}[]

const Features = ({ featuresList }: { featuresList: Features }) => {
  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        {/* Header */}
        <div className='mb-12 space-y-4 text-center sm:mb-16 lg:mb-24'>
          <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>
            Quickly build, share, and{' '}
            <span className='relative z-10'>
              launch your perfect SaaS
              <span
                className='bg-primary absolute bottom-0 left-0 -z-10 h-px w-full max-sm:hidden'
                aria-hidden='true'
              />
            </span>{' '}
            solution!
          </h2>
          <p className='text-muted-foreground text-xl'>
            JetShip is your all-in-one starter kit for building and launching a thriving subscription or one-time
            purchase SaaS business.
          </p>
        </div>

        <div className='space-y-16'>
          <div className='flex items-start gap-4 lg:items-center'>
            <Avatar className='size-13 rounded-md after:border-0'>
              <AvatarFallback className='bg-muted text-foreground rounded-md'>
                <IconPlaceholder
                  lucide='RocketIcon'
                  tabler='IconRocket'
                  hugeicons='Rocket01Icon'
                  phosphor='RocketIcon'
                  remixicon='RiRocketLine'
                  className='size-6'
                />
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className='mb-1 text-2xl font-semibold'>Launch with Confidence.</h2>
              <p className='text-muted-foreground text-lg'>
                JetShip provides all the essential tools and resources needed to launch your project efficiently
              </p>
            </div>
          </div>

          <div className='grid items-center gap-8 sm:gap-16 lg:grid-cols-2 lg:gap-24'>
            {/* Image */}
            <img
              src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/features/image-5.png'
              alt='Dashboard Preview'
              className='w-full rounded-xl border dark:hidden'
            />
            <img
              src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/features/image-5-dark.png'
              alt='Dashboard Preview'
              className='hidden w-full rounded-xl border dark:inline-block'
            />

            {/* Features List */}
            <div className='space-y-7'>
              {featuresList.map((item, index) => (
                <div key={index} className='group space-y-3'>
                  <div className='group-hover:text-primary flex items-center gap-2 transition-colors duration-300 [&>svg]:size-5'>
                    {item.icon}
                    <h5 className='text-lg font-medium'>{item.title}</h5>
                  </div>
                  <p className='text-muted-foreground'>{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Features
