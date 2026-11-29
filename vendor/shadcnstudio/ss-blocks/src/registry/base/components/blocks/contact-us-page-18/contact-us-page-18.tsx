import type { ReactElement } from 'react'

import ContactForm from '@/components/shadcn-studio/blocks/contact-us-page-18/contact-form'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Card, CardContent } from '@/components/ui/card'
import { MotionPreset } from '@/components/ui/motion-preset'

export type ConsultationBenefit = {
  id: number
  title: string
  description: string
  icon: ReactElement
}

const BookAppointment = ({ consultationBenefits }: { consultationBenefits: ConsultationBenefit[] }) => {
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

            <p className='text-muted-foreground text-lg'>
              Share your skin concern, choose a preferred time, and our care team will help you take the right next
              step.
            </p>
          </div>
        </MotionPreset>

        <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
          <MotionPreset fade slide={{ direction: 'left', offset: 75 }} transition={{ duration: 0.4 }} delay={0.2}>
            <ContactForm />
          </MotionPreset>
          <MotionPreset fade slide={{ direction: 'left', offset: 75 }} transition={{ duration: 0.4 }}>
            <div className='flex h-full flex-col gap-6'>
              <a href='#'>
                <Card className='border-border/5 hover:border-border border py-4 shadow-none ring-0 transition-all duration-300'>
                  <CardContent className='px-4'>
                    <div className='flex flex-col gap-6 lg:flex-row'>
                      <div className='relative overflow-hidden rounded-lg lg:max-h-60 lg:max-w-50'>
                        <iframe
                          className='size-full brightness-95 contrast-125 grayscale'
                          src='https://maps.google.com/maps?hl=en&amp;q=%20new%20york+(New%20york)&amp;t=&amp;z=12&amp;ie=UTF8&amp;iwloc=B&amp;output=embed'
                          title='Google Maps'
                        />
                        <div className='bg-primary/20 pointer-events-none absolute inset-0 mix-blend-color' />
                      </div>
                      <div className='w-full space-y-6'>
                        <div className='flex justify-between'>
                          <div className='max-w-65 space-y-2.5'>
                            <h3 className='text-base'>Visit PureSkin Clinic</h3>
                            <p className='text-muted-foreground'>
                              Find us easily and visit for your scheduled skin consultation.
                            </p>
                          </div>
                          <div className='bg-muted flex size-8 shrink-0 items-center justify-center rounded-lg'>
                            <IconPlaceholder
                              lucide='ArrowRightIcon'
                              tabler='IconArrowRight'
                              hugeicons='ArrowRight01Icon'
                              phosphor='ArrowRightIcon'
                              remixicon='RiArrowRightLine'
                              className='size-4'
                            />
                          </div>
                        </div>
                        <div className='space-y-3'>
                          <div className='flex items-center gap-2'>
                            <IconPlaceholder
                              lucide='MapPinIcon'
                              tabler='IconMapPin'
                              hugeicons='MapPinIcon'
                              phosphor='MapPinIcon'
                              remixicon='RiMapPinLine'
                              className='size-5 shrink-0 stroke-[1.5]'
                            />
                            <p className='text-muted-foreground'>123, Corporate Street, New York 10001</p>
                          </div>
                          <div className='flex items-center gap-2'>
                            <IconPlaceholder
                              lucide='PhoneIcon'
                              tabler='IconPhone'
                              hugeicons='Call02Icon'
                              phosphor='PhoneIcon'
                              remixicon='RiPhoneLine'
                              className='size-5 shrink-0 stroke-[1.5]'
                            />
                            <p className='text-muted-foreground'>+1 (123) 123-456</p>
                          </div>
                          <div className='flex items-center gap-2'>
                            <IconPlaceholder
                              lucide='MailIcon'
                              tabler='IconMail'
                              hugeicons='MailIcon'
                              phosphor='EnvelopeIcon'
                              remixicon='RiMailLine'
                              className='size-5 shrink-0 stroke-[1.5]'
                            />
                            <p className='text-muted-foreground'>pureskin@gmail.com</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </a>
              <MotionPreset
                fade
                slide={{ direction: 'up', offset: 75 }}
                transition={{ duration: 0.45 }}
                delay={0.3}
                className='bg-primary/10 relative flex flex-1 flex-col justify-between gap-6 overflow-hidden rounded-xl p-4'
              >
                <div className='flex flex-col gap-4'>
                  <div className='bg-card flex size-14.5 items-center justify-center rounded-lg'>
                    <IconPlaceholder
                      lucide='ShieldUserIcon'
                      tabler='IconUserShield'
                      hugeicons='ShieldUserIcon'
                      phosphor='ShieldCheckIcon'
                      remixicon='RiShieldUserLine'
                      className='size-8 shrink-0'
                    />
                  </div>
                  <div className='max-w-xs'>
                    <h3 className='text-2xl'>Quick Care Support</h3>
                    <p className='text-muted-foreground text-sm'>
                      Have a question before booking? Our team will guide you with the right next step.
                    </p>
                  </div>
                </div>
                <a href='#' className='text-primary bg-card z-1 flex items-center justify-end gap-2.5 rounded-lg p-3'>
                  <div>Quick Care Support</div>
                  <IconPlaceholder
                    lucide='ArrowRightIcon'
                    tabler='IconArrowRight'
                    hugeicons='ArrowRight01Icon'
                    phosphor='ArrowRightIcon'
                    remixicon='RiArrowRightLine'
                  />
                </a>
                <img
                  src='https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/book-appointment-images/book-appointment-2.png'
                  alt='Support representative'
                  loading='lazy'
                  className='absolute -right-33 -bottom-42 hidden scale-46 grayscale-75 xl:block'
                />
              </MotionPreset>
            </div>
          </MotionPreset>
        </div>
        <MotionPreset
          fade
          slide={{ direction: 'down', offset: 75 }}
          transition={{ duration: 0.45 }}
          delay={0.3}
          className='grid grid-cols-1 gap-4 p-6 md:grid-cols-2 lg:grid-cols-4'
        >
          {consultationBenefits.map(benefit => (
            <div
              key={benefit.id}
              className='flex flex-wrap items-center gap-3 px-2 max-sm:border-b max-sm:pb-4 max-sm:last:border-b-0 sm:odd:border-r lg:border-r lg:last:border-r-0'
            >
              {benefit.icon}
              <div className='space-y-1.5'>
                <h3 className='text-base font-medium'>{benefit.title}</h3>
                <p className='text-muted-foreground text-sm'>{benefit.description}</p>
              </div>
            </div>
          ))}
        </MotionPreset>
      </div>
    </section>
  )
}

export default BookAppointment
