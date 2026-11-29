// Type Imports
import type { ReactElement } from 'react'

// Component Imports
import { Card, CardContent } from '@/components/ui/card'
import { MotionPreset } from '@/components/ui/motion-preset'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import DoctorCarousel from './doctor-carousel'

export type MissionPoint = {
  id: number
  text: string
}

export type Differentiator = {
  id: number
  icon: ReactElement
  title: string
  description: string
}

export type DoctorProfile = {
  name: string
  role: string
  image: string
  bio: string
  quote: string
}

const AboutUs = ({
  missionChecklist,
  differentiators,
  doctorProfiles
}: {
  missionChecklist: MissionPoint[]
  differentiators: Differentiator[]
  doctorProfiles: DoctorProfile[]
}) => {
  return (
    <section className='bg-muted py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8'>
        <MotionPreset fade blur slide={{ direction: 'down', offset: 75 }} transition={{ duration: 0.45 }}>
          <div className='flex flex-col items-center gap-4'>
            <span className='text-muted-foreground inline-flex w-fit shrink-0 items-center justify-center gap-2 text-base whitespace-nowrap uppercase'>
              <span className='bg-primary size-4 rounded-full' aria-hidden='true' />
              our story
            </span>
            <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>
              A Modern Dermatology Clinic Built on Trust
            </h2>
            <p className='text-muted-foreground text-lg'>
              PureSkin began with a simple goal: to make expert dermatology feel more personal, honest, and easier to
              trust.
            </p>
          </div>
        </MotionPreset>

        <div className='space-y-6'>
          <MotionPreset
            fade
            blur
            slide={{ direction: 'down', offset: 75 }}
            transition={{ duration: 0.45 }}
            delay={0.1}
            className='grid grid-cols-1 gap-6 md:grid-cols-5'
          >
            <Card className='border-border/10 hover:border-border border shadow-none ring-0 transition-all duration-300 md:col-span-3'>
              <CardContent className='flex flex-col justify-between gap-16'>
                <div className='space-y-3'>
                  <h3 className='text-2xl font-semibold'>Our Mission</h3>
                  <p className='text-muted-foreground text-lg'>
                    Our mission is to make expert skin care feel clear, personal, and comfortable for every patient. At
                    PureSkin, we take time to understand your concerns, explain your options honestly, and guide you
                    toward treatments that support healthier, more confident skin.
                  </p>
                </div>

                <ul className='space-y-2.5'>
                  {missionChecklist.map(point => (
                    <li key={point.id} className='flex items-center gap-2'>
                      <IconPlaceholder
                        lucide='CheckCheckIcon'
                        tabler='IconChecks'
                        hugeicons='CheckmarkCircle02Icon'
                        phosphor='ChecksIcon'
                        remixicon='RiCheckDoubleLine'
                        className='text-primary size-6 shrink-0'
                      />
                      <span className='text-muted-foreground text-sm'>{point.text}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <img
              src='https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/our-story-images/our-story-1.png'
              alt='PureSkin clinic interior'
              className='size-full min-h-64 rounded-lg object-cover transition-all duration-300 hover:-translate-x-1.5 md:col-span-2'
            />
          </MotionPreset>

          <MotionPreset fade blur slide={{ direction: 'down', offset: 75 }} transition={{ duration: 0.45 }} delay={0.2}>
            <Card className='border-border/10 hover:border-border border shadow-none ring-0 transition-all duration-300'>
              <CardContent className='flex flex-col gap-16'>
                <div className='space-y-3'>
                  <h3 className='text-2xl font-semibold'>What Makes PureSkin Different</h3>
                  <p className='text-muted-foreground text-lg'>
                    PureSkin combines expert dermatology, honest consultation, and personalized treatment planning to
                    make every skin journey feel clear, safe, and patient-focused. We listen first, explain every option
                    with care, and create treatment plans that support healthier skin with comfort, trust, and visible
                    results.
                  </p>
                </div>

                <div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4'>
                  {differentiators.map(item => (
                    <div
                      key={item.id}
                      className='bg-primary/5 hover:border-border border-border/10 linear space-y-3 rounded-lg border p-4 transition-all duration-300 hover:scale-95'
                    >
                      <div>{item.icon}</div>

                      <div className='space-y-1.5'>
                        <p className='text-base font-medium'>{item.title}</p>
                        <p className='text-muted-foreground text-sm'>{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </MotionPreset>

          <MotionPreset fade blur slide={{ direction: 'down', offset: 75 }} transition={{ duration: 0.45 }} delay={0.3}>
            <DoctorCarousel doctorProfiles={doctorProfiles} />
          </MotionPreset>
        </div>
      </div>
    </section>
  )
}

export default AboutUs
