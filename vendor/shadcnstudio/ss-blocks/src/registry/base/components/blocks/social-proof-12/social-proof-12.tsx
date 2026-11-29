// React Imports
import { type ReactElement } from 'react'

// Component Imports
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { NumberTicker } from '@/components/ui/number-ticker'

export type socialProps = {
  icon: ReactElement
  numbers: string
  subTitle: string
  description: string
}

const SocialProof = ({ socialData }: { socialData: socialProps[] }) => {
  return (
    <section className='bg-card py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='mb-12 flex flex-col items-center gap-4 text-center sm:mb-16 lg:mb-24'>
          <Badge variant='outline' className='border-primary h-auto border text-sm font-normal'>
            By the Numbers
          </Badge>
          <h2 className='text-2xl font-semibold tracking-tight md:text-3xl lg:text-4xl'>Proven Results</h2>
          <p className='text-muted-foreground text-xl'>
            Explore the data that shows how our designs, strategies, and campaigns have helped brands achieve remarkable
            success. With measurable outcomes, we ensure that your investment delivers results.
          </p>
        </div>

        <div className='grid grid-cols-1 gap-10 md:grid-cols-3'>
          {socialData.map((data, index) => {
            const numericValue = parseFloat(data.numbers)
            const suffix = data.numbers.replace(/^[\d.,]+/, '')

            return (
              <div key={index} className='flex flex-col gap-6'>
                <Card className='w-full rounded-lg border border-dashed shadow-none ring-0'>
                  <CardContent className='flex flex-col gap-8 lg:flex-row lg:items-center'>
                    <div className='relative [&>svg]:size-10 [&>svg]:stroke-[1.5]'>
                      {data.icon}
                      <span className='bg-primary/10 text-primary absolute -top-2 left-2.5 size-12 rounded-full' />
                    </div>
                    <div className=''>
                      <CardTitle className='text-primary text-4xl font-medium md:text-5xl'>
                        <NumberTicker value={numericValue} stiffness={150} />
                        {suffix}
                      </CardTitle>
                      <CardDescription className='text-foreground text-lg font-normal'>{data.subTitle}</CardDescription>
                    </div>
                  </CardContent>
                </Card>
                <p className='text-muted-foreground text-xl'>{data.description}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default SocialProof
