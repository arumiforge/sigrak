'use client'

import type { ReactNode } from 'react'
import { useState, useEffect } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import TestimonialStack from '@/components/shadcn-studio/blocks/features-section-27/testimonial-stack'
import type { TestimonialCard } from '@/components/shadcn-studio/blocks/features-section-27/testimonial-stack'

import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'

import { MotionPreset } from '@/components/ui/motion-preset'

type Tab = {
  name: string
  value: string
  image: string
  icon: ReactNode
  title: string
  description: string
  link: string
  testimonials: TestimonialCard[]
}[]

const Features = ({ tabs }: { tabs: Tab }) => {
  const [activeTab, setActiveTab] = useState(tabs[0]?.value || 'sales')

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTab(currentTab => {
        const currentIndex = tabs.findIndex(tab => tab.value === currentTab)
        const nextIndex = (currentIndex + 1) % tabs.length

        return tabs[nextIndex].value
      })
    }, 5000)

    return () => clearInterval(interval)
  }, [tabs, activeTab])

  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='border-y'>
        <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
          <Tabs value={activeTab} onValueChange={setActiveTab} className='w-full'>
            <div className='grid border-x lg:grid-cols-3'>
              {/* Left Section */}
              <div className='flex flex-col justify-between lg:col-span-2'>
                <h2 className='px-4 py-9 text-3xl font-medium md:text-4xl lg:text-5xl'>
                  See how we drives <span className='text-muted-foreground'>success</span> for{' '}
                  <span className='text-muted-foreground'>every</span> team.
                </h2>
                <Separator />
                {tabs.map(tab => (
                  <TabsContent key={tab.value} value={tab.value} className='px-4 pt-8'>
                    <MotionPreset fade blur transition={{ duration: 0.5 }}>
                      <div className='space-y-4'>
                        <h3 className='text-3xl font-medium'>{tab.title}</h3>
                        <p className='text-muted-foreground line-clamp-7 text-lg'>{tab.description}</p>
                        <Button
                          variant='link'
                          className='group px-0!'
                          render={<a href={tab.link} />}
                          nativeButton={false}
                        >
                          Learn more
                          <IconPlaceholder
                            lucide='ArrowRightIcon'
                            tabler='IconArrowRight'
                            hugeicons='ArrowRight02Icon'
                            phosphor='ArrowRightIcon'
                            remixicon='RiArrowRightLine'
                            className='transition-transform duration-200 group-hover:translate-x-0.5'
                          />
                        </Button>
                      </div>
                    </MotionPreset>
                  </TabsContent>
                ))}
                {/* Tab Triggers */}
                <TabsList className='*:not-last:border-r-border mt-8 h-fit w-full justify-start divide-x rounded-none border-t bg-transparent p-0 group-data-horizontal/tabs:h-fit'>
                  {tabs.map(tab => (
                    <TabsTrigger
                      key={tab.value}
                      value={tab.value}
                      className='text-foreground data-active:bg-muted data-active:text-primary dark:data-active:bg-muted dark:data-active:text-primary [&>span:first-child]:bg-primary/10 [&>span:first-child]:text-primary data-active:[&>span:first-child]:bg-primary data-active:[&>span:first-child]:text-primary-foreground basis-1/3 cursor-pointer gap-x-4 gap-y-3 rounded-none font-normal group-data-[variant=default]/tabs-list:data-active:shadow-none max-sm:flex-col max-sm:justify-start max-sm:py-4 sm:h-18'
                    >
                      <span className='flex size-7 shrink-0 items-center justify-center rounded-md [&>svg]:size-4'>
                        {tab.icon}
                      </span>
                      <span className='text-base text-wrap lg:text-xl'>{tab.name}</span>
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>

              {/* Right Section - Image and Reviews */}
              {tabs.map(tab => (
                <TabsContent
                  key={tab.value}
                  value={tab.value}
                  render={<div className='border-l max-lg:hidden' />}
                  className='border-l max-lg:hidden'
                >
                  <div className='relative h-140 w-full'>
                    <img src={tab.image} alt={`${tab.name} Image`} className='size-full object-cover' />
                    <div className='absolute inset-x-6 bottom-6'>
                      <TestimonialStack testimonials={tab.testimonials} />
                    </div>
                  </div>
                </TabsContent>
              ))}
            </div>
          </Tabs>
        </div>
      </div>
    </section>
  )
}

export default Features
