import type { ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { MotionPreset } from '@/components/ui/motion-preset'

type Content = {
  buttonIcon: ReactElement
  title: string
  description: string
  image: string
  documentationLink: string
}

type tabsData = {
  name: string
  icon: ReactElement
  value: string
  content: Content
}[]

const Features = ({ tabs }: { tabs: tabsData }) => {
  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='mb-6 flex items-center justify-between gap-9 max-sm:flex-col'>
          <div className='max-w-3xl'>
            <MotionPreset
              component='h2'
              className='mb-4 text-2xl font-semibold md:text-3xl lg:text-4xl'
              fade
              slide={{ direction: 'left', offset: 50 }}
              blur
              transition={{ duration: 0.5 }}
            >
              Features that you need.
            </MotionPreset>
            <MotionPreset
              component='p'
              className='text-muted-foreground text-xl'
              fade
              blur
              slide={{ direction: 'left', offset: 50 }}
              delay={0.2}
              transition={{ duration: 0.5 }}
            >
              Discover a suite of essential features designed to enhance your experience. Enjoy customizable settings,
              real-time notifications, and integrated support tools to streamline your workflow and keep you productive.
            </MotionPreset>
          </div>

          {/* Logo */}
          <MotionPreset
            fade
            blur
            zoom={{ initialScale: 0.75 }}
            delay={0.4}
            transition={{ duration: 0.5 }}
            className='mx-auto flex'
          >
            <div className='relative flex size-36 items-center justify-center'>
              <div className='absolute inset-0 flex items-center justify-center'>
                <img
                  src='https://cdn.shadcnstudio.com/ss-assets/logo/logo-square.png'
                  className='z-1 size-32 rounded-4xl dark:invert'
                  alt='brand-logo'
                />
              </div>
              <div className='absolute inset-0'>
                <div className='border-primary absolute inset-12 animate-ping rounded-3xl border-2'></div>
                <div className='border-primary/60 absolute inset-8 animate-ping rounded-3xl border-2'></div>
                <div className='border-primary/40 absolute inset-6 animate-ping rounded-3xl border-2'></div>
              </div>
            </div>
          </MotionPreset>
        </div>

        <Tabs defaultValue='upload-files' className='gap-8 sm:gap-16 xl:gap-24'>
          <MotionPreset fade blur slide={{ direction: 'left', offset: 50 }} delay={0.4} transition={{ duration: 0.5 }}>
            <TabsList className='group-data-horizontal/tabs:h-full max-sm:w-full max-sm:flex-col'>
              {tabs.map(({ icon, name, value }) => (
                <TabsTrigger key={value} value={value} className='flex items-center gap-1 px-2.5 max-sm:w-full sm:px-3'>
                  {icon}
                  {name}
                </TabsTrigger>
              ))}
            </TabsList>
          </MotionPreset>

          {tabs.map(tab => (
            <TabsContent key={tab.value} value={tab.value}>
              <div className='flex flex-col items-center justify-between gap-11 lg:flex-row'>
                <MotionPreset fade slide={{ direction: 'down', offset: 70 }} blur transition={{ duration: 0.7 }}>
                  <div className='flex flex-col gap-4 lg:w-xl xl:w-2xl'>
                    <Avatar className='after:border-primary'>
                      <AvatarFallback className='text-primary bg-transparent [&>svg]:size-4'>
                        {tab.content.buttonIcon}
                      </AvatarFallback>
                    </Avatar>

                    <p className='text-primary text-base font-medium uppercase'>{tab.name}</p>

                    <h3 className='text-card-foreground text-2xl font-semibold'>{tab.content.title}</h3>

                    <p className='text-muted-foreground text-base'>{tab.content.description}</p>

                    <Button
                      className='w-fit rounded-full'
                      size='lg'
                      render={<a href={tab.content.documentationLink} />}
                      nativeButton={false}
                    >
                      See Documentation{' '}
                      <IconPlaceholder
                        lucide='ChevronRightIcon'
                        tabler='IconChevronRight'
                        hugeicons='ArrowRight01Icon'
                        phosphor='CaretRightIcon'
                        remixicon='RiArrowRightSLine'
                        className='transition-transform duration-200 group-hover/button:translate-x-0.5'
                      />
                    </Button>
                  </div>
                </MotionPreset>

                <MotionPreset fade blur zoom={{ initialScale: 0.75 }} transition={{ duration: 0.7 }}>
                  <img
                    src={tab.content.image}
                    alt={tab.name}
                    loading='lazy'
                    className='h-103 w-118 object-contain dark:hidden'
                  />
                  <img
                    src={`${tab.content.image.replace('.png', '-dark.png')}`}
                    alt={tab.name}
                    loading='lazy'
                    className='hidden h-103 w-118 object-contain dark:inline-block'
                  />
                </MotionPreset>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  )
}

export default Features
