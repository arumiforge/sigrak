import ContactForm from '@/components/shadcn-studio/blocks/contact-us-page-17/contact-form'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'
import { MotionPreset } from '@/components/ui/motion-preset'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

const ContactUs = () => {
  return (
    <section className='bg-muted py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8'>
        <MotionPreset fade slide={{ direction: 'down', offset: 75 }} transition={{ duration: 0.45 }}>
          <div className='flex flex-col items-center gap-4 text-center'>
            <span className='text-muted-foreground inline-flex w-fit shrink-0 items-center justify-center gap-2 text-base whitespace-nowrap uppercase'>
              <span className='bg-primary size-4 rounded-full' aria-hidden='true' />
              Book Appointment
            </span>

            <h2 className='text-2xl font-semibold tracking-tight md:text-3xl lg:text-4xl'>
              Book Your Skin Consultation
            </h2>

            <p className='text-muted-foreground max-w-2xl text-lg'>
              Share your skin concern, choose a preferred time, and our care team will help you take the right next
              step.
            </p>
          </div>
        </MotionPreset>

        <div className='grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-7'>
          <MotionPreset
            fade
            slide={{ direction: 'left', offset: 75 }}
            transition={{ duration: 0.4 }}
            className='xl:col-span-4'
          >
            <Card className='shadow-none ring-0'>
              <CardContent>
                <div className='flex flex-col gap-6'>
                  <div className='relative size-full min-h-58 overflow-hidden rounded-lg'>
                    <iframe
                      className='size-full min-h-58 brightness-95 contrast-125 grayscale'
                      src='https://maps.google.com/maps?hl=en&amp;q=%20new%20york+(New%20york)&amp;t=&amp;z=12&amp;ie=UTF8&amp;iwloc=B&amp;output=embed'
                      title='Google Maps'
                    />
                    <div className='bg-primary/20 pointer-events-none absolute inset-0 mix-blend-color' />
                  </div>
                  <MotionPreset
                    fade
                    slide={{ direction: 'up', offset: 75 }}
                    transition={{ duration: 0.45 }}
                    delay={0.3}
                    className='bg-muted grid grid-cols-1 gap-6 rounded-lg p-4 md:grid-cols-2'
                  >
                    <div>
                      <img
                        src='https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/book-appointment-images/book-appointment-1.png'
                        alt='Clinic interior'
                        loading='lazy'
                        className='size-full rounded-lg object-cover'
                      />
                    </div>
                    <div className='flex flex-col gap-2.5'>
                      <h4 className='text-base'>Your skin journey, simplified</h4>
                      <p className='text-muted-foreground text-sm'>
                        Share your concern and our team will help you choose the right next step.
                      </p>
                      <Avatar className='size-10 after:rounded-lg after:border-none'>
                        <AvatarFallback className='bg-primary/10 text-primary rounded-lg'>
                          <IconPlaceholder
                            lucide='MapPinIcon'
                            tabler='IconMapPin'
                            hugeicons='MapPinIcon'
                            phosphor='MapPinIcon'
                            remixicon='RiMapPinLine'
                            className='size-5'
                          />
                        </AvatarFallback>
                      </Avatar>
                      <div className='space-y-1.5'>
                        <h4 className='text-base'>Working Hours</h4>
                        <p className='text-muted-foreground text-sm'>Monday To Saturday</p>
                        <p className='text-muted-foreground text-sm'>9:00 AM — 6:00 PM</p>
                      </div>
                    </div>
                  </MotionPreset>
                </div>
              </CardContent>
            </Card>
          </MotionPreset>
          <MotionPreset
            fade
            slide={{ direction: 'left', offset: 75 }}
            transition={{ duration: 0.4 }}
            delay={0.2}
            className='xl:col-span-3'
          >
            <ContactForm />
          </MotionPreset>
        </div>
      </div>
    </section>
  )
}

export default ContactUs
