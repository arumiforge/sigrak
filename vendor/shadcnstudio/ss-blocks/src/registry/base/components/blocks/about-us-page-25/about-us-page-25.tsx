import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { NumberTicker } from '@/components/ui/number-ticker'
import { MotionPreset } from '@/components/ui/motion-preset'

export type Feature = {
  id: number
  title: string
  icon: React.ReactElement
}

export type Stat = {
  id: number
  value: number
  decimalPlaces?: number
  suffix?: string
  icon?: string
  title: string
  description: string
}

const AboutUs = ({ features, stats }: { features: Feature[]; stats: Stat[] }) => {
  return (
    <section id='about' className='bg-muted py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto flex max-w-7xl flex-col gap-16 px-4 sm:px-6 lg:px-8'>
        <div className='grid grid-cols-1 gap-16 md:grid-cols-2'>
          <div className='flex flex-col justify-between gap-8'>
            <MotionPreset fade slide={{ direction: 'down', offset: 75 }} transition={{ duration: 0.45 }}>
              <div className='flex flex-col gap-4'>
                <span className='text-muted-foreground inline-flex w-fit shrink-0 items-center justify-center gap-2 text-base whitespace-nowrap uppercase'>
                  <span className='bg-primary size-4 rounded-full' aria-hidden='true' />
                  About Us
                </span>
                <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>
                  A Modern Dermatology Clinic Built on Trust and Results
                </h2>
                <p className='text-muted-foreground text-lg'>
                  PureSkin combines expert skin consultation, advanced treatment options, patient-focused care, and a
                  premium clinic environment to help people take the next step toward healthier, clearer skin.
                </p>
                <Button
                  render={<a href='#' />}
                  nativeButton={false}
                  size='lg'
                  className='relative self-start overflow-hidden before:absolute before:inset-0 before:rounded-[inherit] before:bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.5)_50%,transparent_75%,transparent_100%)] before:bg-size-[250%_250%,100%_100%] before:bg-position-[200%_0,0_0] before:bg-no-repeat before:transition-[background-position_0s_ease] before:duration-1000 hover:before:bg-position-[-100%_0,0_0] dark:before:bg-[linear-gradient(45deg,transparent_25%,rgba(0,0,0,0.2)_50%,transparent_75%,transparent_100%)]'
                >
                  View More
                </Button>
              </div>
            </MotionPreset>
            <MotionPreset
              fade
              slide={{ direction: 'left', offset: 75 }}
              transition={{ duration: 0.45 }}
              className='grid grid-cols-1 gap-6 lg:grid-cols-2'
            >
              {features.map(feature => {
                return (
                  <div
                    key={feature.id}
                    className='dark:text-muted-foreground flex items-center gap-1.5 transition-transform duration-300 hover:translate-x-1.5'
                  >
                    <div>{feature.icon}</div>
                    <p>{feature.title}</p>
                  </div>
                )
              })}
            </MotionPreset>
          </div>

          <MotionPreset fade slide={{ direction: 'right', offset: 75 }} transition={{ duration: 0.45 }}>
            <img
              src='https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/about-us-images/about-4.png'
              alt='about-us-image'
              className='size-full rounded-xl object-cover object-right transition-transform duration-300 hover:scale-102 xl:max-h-108'
            />
          </MotionPreset>
        </div>
        <MotionPreset
          fade
          slide={{ direction: 'down', offset: 75 }}
          transition={{ duration: 0.45 }}
          className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'
        >
          {stats.map(stat => {
            return (
              <Card
                key={stat.id}
                className='bg-card border-border/20 hover:border-border justify-between gap-16 border shadow-none ring-0 transition-all duration-300 sm:last:col-span-2 lg:last:col-span-1'
              >
                <CardHeader className='gap-1.5'>
                  <div className='text-primary flex items-center gap-1 text-3xl font-bold sm:text-4xl'>
                    <NumberTicker value={stat.value} decimalPlaces={stat.decimalPlaces} stiffness={100} />
                    {stat.suffix}
                    <div>{stat.icon}</div>
                  </div>
                  <CardTitle className='text-foreground text-2xl font-semibold'>{stat.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className='text-base font-medium'>{stat.description}</CardDescription>
                </CardContent>
              </Card>
            )
          })}
        </MotionPreset>
      </div>
    </section>
  )
}

export default AboutUs
