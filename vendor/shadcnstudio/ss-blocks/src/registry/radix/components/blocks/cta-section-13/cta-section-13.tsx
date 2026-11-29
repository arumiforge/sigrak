// Component Imports
import { PrimaryOrionButton, SecondaryOrionButton } from '@/components/ui/orion-button'
import { Card, CardContent } from '@/components/ui/card'
import { NumberTicker } from '@/components/ui/number-ticker'
import Grill from '@/assets/svg/grill'

type Stat = {
  number: number
  suffix: string
  description: string
}

type CTAProps = {
  stats: Stat[]
}

const CTA = ({ stats }: CTAProps) => {
  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='border-y'>
        <div className='container mx-auto max-w-7xl min-[1281px]:border-x'>
          <div className='grid grid-cols-1 gap-0 md:grid-cols-2'>
            {/* Left Column - Content */}
            <div className='p-4'>
              <Card className='relative z-1 flex h-full items-center justify-center overflow-hidden rounded-lg'>
                <CardContent className='lg:px-8'>
                  <h2 className='mb-4 text-2xl font-semibold md:text-3xl lg:text-4xl'>
                    Boost your team&apos;s productivity with AI in minutes
                  </h2>
                  <p className='text-muted-foreground mb-8 text-lg'>
                    Automate repetitive workflows, get instant insights, and scale your output effortlessly with
                    FlowMate. Start free or connect with our team to see it in action.
                  </p>
                  <div className='flex flex-col gap-3 sm:flex-row sm:gap-4'>
                    <PrimaryOrionButton asChild>
                      <a href='#'>Get started</a>
                    </PrimaryOrionButton>
                    <SecondaryOrionButton asChild>
                      <a href='#'>View pricing</a>
                    </SecondaryOrionButton>
                  </div>
                </CardContent>
                <div className='absolute top-1/3 right-[-34%] -z-1 rotate-45 max-lg:hidden'>
                  <div className='absolute inset-0 shadow-[inset_0px_0px_20px_20px_var(--card)]'></div>
                  <Grill />
                </div>
              </Card>
            </div>
            {/* Right Column - Stats */}
            <div className='flex flex-col justify-center max-md:border-t md:border-l'>
              {stats.map((stat, index) => (
                <div key={index} className='space-y-3 border-b px-6 py-6 last:border-b-0 md:py-8'>
                  <div className='text-2xl font-medium md:text-3xl lg:text-4xl'>
                    <NumberTicker value={stat.number} />
                    {stat.suffix}
                  </div>
                  <p className='text-muted-foreground text-sm sm:text-base'>{stat.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default CTA
