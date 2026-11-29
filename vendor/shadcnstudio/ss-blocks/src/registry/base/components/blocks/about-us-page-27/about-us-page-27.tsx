import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { MotionPreset } from '@/components/ui/motion-preset'

export type ConsultationStep = {
  id: number
  title: string
  description: string
}

const AboutUs = ({ consultationSteps }: { consultationSteps: ConsultationStep[] }) => {
  return (
    <section className='bg-muted py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8'>
        <div className='flex flex-col justify-between gap-16 sm:flex-row'>
          <MotionPreset
            fade
            slide={{ direction: 'left', offset: 75 }}
            transition={{ duration: 0.4 }}
            className='max-w-lg flex-1'
          >
            <img
              src='https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/how-it-works-images/how-it-works-1.png'
              alt='skin-consultation'
              className='size-full rounded-lg object-cover transition-transform duration-300 hover:scale-102'
            />
          </MotionPreset>
          <MotionPreset
            fade
            slide={{ direction: 'down', offset: 75 }}
            transition={{ duration: 0.4 }}
            className='flex-1 space-y-4'
          >
            <div className='flex flex-col gap-4'>
              <span className='text-muted-foreground inline-flex w-fit shrink-0 items-center justify-center gap-2 text-base whitespace-nowrap uppercase'>
                <span className='bg-primary size-4 rounded-full' aria-hidden='true' />
                HOW IT WORKS
              </span>
              <h2 className='max-w-sm text-2xl font-semibold md:text-3xl lg:text-4xl'>
                A Simple Consultation Process, Designed Around You
              </h2>
              <p className='text-muted-foreground text-lg'>
                From sharing your skin concern to visiting our clinic, PureSkin keeps every step clear, comfortable, and
                focused on your skin needs.
              </p>
              <Button
                render={<a href='#' />}
                nativeButton={false}
                size='lg'
                className='relative self-start overflow-hidden before:absolute before:inset-0 before:rounded-[inherit] before:bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.5)_50%,transparent_75%,transparent_100%)] before:bg-size-[250%_250%,100%_100%] before:bg-position-[200%_0,0_0] before:bg-no-repeat before:transition-[background-position_0s_ease] before:duration-1000 hover:before:bg-position-[-100%_0,0_0] dark:before:bg-[linear-gradient(45deg,transparent_25%,rgba(0,0,0,0.2)_50%,transparent_75%,transparent_100%)]'
              >
                Explore More
              </Button>
            </div>
          </MotionPreset>
        </div>

        <MotionPreset
          fade
          slide={{ direction: 'left', offset: 75 }}
          transition={{ duration: 0.4 }}
          className='relative grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4'
        >
          {consultationSteps.map(step => (
            <Card
              key={step.id}
              className='border-border/10 hover:border-border gap-4 border shadow-none ring-0 transition-all duration-300 not-last:overflow-visible max-sm:overflow-hidden! sm:max-lg:even:overflow-hidden'
            >
              <CardContent className='space-y-11'>
                <div className='relative flex items-center gap-3'>
                  <span className='bg-secondary text-secondary-foreground dark:border-primary/20 z-10 flex size-8 shrink-0 items-center justify-center rounded-lg border text-base font-semibold'>
                    {step.id}
                  </span>
                  <span className='bg-primary absolute top-4 left-0 h-px w-[calc(100%+48px)]' aria-hidden='true' />
                </div>
                <div className='space-y-1'>
                  <h3 className='text-xl font-semibold'>{step.title}</h3>
                  <p className='text-muted-foreground text-base font-medium'>{step.description}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </MotionPreset>
      </div>
    </section>
  )
}

export default AboutUs
