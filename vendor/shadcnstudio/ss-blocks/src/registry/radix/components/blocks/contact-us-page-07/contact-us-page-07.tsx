import type { ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'

type ContactMethod = {
  title: string
  description: string
  icon: ReactElement
}[]

type Location = {
  name: string
  image: string
  address: string
  phone: string
  email: string
}[]

const ContactUs = ({ contactMethods, locations }: { contactMethods: ContactMethod; locations: Location }) => {
  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='grid md:grid-cols-2 lg:grid-cols-3'>
          {/* Contact Header */}
          <Card className='rounded-none border shadow-none ring-0'>
            <CardContent className='space-y-4'>
              <p className='text-primary text-sm font-medium uppercase'>Contact</p>
              <CardTitle className='text-2xl font-semibold md:text-3xl lg:text-4xl'>
                Get in touch with us for more information
              </CardTitle>
              <CardDescription className='text-xl'>
                Contact us for inquiries or support we&apos;re here to help and ensure an exceptional experience.
              </CardDescription>
              <Button size='lg' asChild>
                <a href='#'>
                  See All Blogs
                  <IconPlaceholder
                    lucide='ArrowRightIcon'
                    tabler='IconArrowRight'
                    hugeicons='ArrowRight02Icon'
                    phosphor='ArrowRightIcon'
                    remixicon='RiArrowRightLine'
                  />
                </a>
              </Button>
            </CardContent>
          </Card>

          {/* Contact methods */}
          <div className='bg-muted flex items-center lg:col-span-2'>
            <div className='flex gap-11 px-6 py-5 max-lg:flex-col'>
              {contactMethods.map((method, index) => {
                return (
                  <div key={index} className='space-y-4'>
                    <div className='flex items-center gap-4 [&>svg]:size-6'>
                      <h3 className='grow text-xl font-semibold'>{method.title}</h3>
                      {method.icon}
                    </div>
                    <p className='text-muted-foreground'>{method.description}</p>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Location Cards */}
          {locations.map((location, index) => (
            <div key={index} className='relative h-90 max-lg:last:col-span-full'>
              <img src={location.image} alt={location.name} className='h-full w-full object-cover' />
              <Card className='absolute bottom-0 w-full rounded-none bg-transparent text-white shadow-none ring-0'>
                <CardContent>
                  <h3 className='mb-6 text-3xl font-bold'>{location.name}</h3>
                  <div className='space-y-2 text-base font-medium'>
                    <div className='flex items-center gap-2'>
                      <IconPlaceholder
                        lucide='MapPinIcon'
                        tabler='IconMapPin'
                        hugeicons='Location01Icon'
                        phosphor='MapPinIcon'
                        remixicon='RiMapPinLine'
                        className='size-6 shrink-0'
                      />
                      <p>{location.address}</p>
                    </div>
                    <div className='flex items-center gap-2'>
                      <IconPlaceholder
                        lucide='PhoneIcon'
                        tabler='IconPhone'
                        hugeicons='Call02Icon'
                        phosphor='PhoneIcon'
                        remixicon='RiPhoneLine'
                        className='size-6 shrink-0'
                      />
                      <p>{location.phone}</p>
                    </div>
                    <div className='flex items-center gap-2'>
                      <IconPlaceholder
                        lucide='MailIcon'
                        tabler='IconMail'
                        hugeicons='MailIcon'
                        phosphor='EnvelopeIcon'
                        remixicon='RiMailLine'
                        className='size-6 shrink-0'
                      />
                      <p>{location.email}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default ContactUs
