import type { ReactElement } from 'react'

import { Accordion as AccordionPrimitive } from '@base-ui/react/accordion'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Accordion, AccordionContent, AccordionItem } from '@/components/ui/accordion'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { MotionPreset } from '@/components/ui/motion-preset'

type FAQItem = {
  question: string
  answer: string
}

type TabData = {
  name: string
  value: string
  icon: ReactElement
  faqs: FAQItem[]
}

type TabsData = TabData[]

const FAQ = ({ tabs }: { tabs: TabsData }) => {
  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        {/* Header */}
        <div className='mb-12 space-y-4 text-center sm:mb-16 lg:mb-24'>
          <MotionPreset
            component='h2'
            className='text-2xl font-semibold md:text-3xl lg:text-4xl'
            fade
            slide={{ direction: 'down', offset: 50 }}
            transition={{ duration: 0.7 }}
          >
            <span className='relative z-10'>
              Common Questions
              <span className='bg-primary absolute bottom-1 left-0 -z-10 h-px w-full'></span>
            </span>
            <span> Answered</span>
          </MotionPreset>
          <MotionPreset
            component='p'
            className='text-muted-foreground text-xl'
            fade
            slide={{ direction: 'down', offset: 50 }}
            delay={0.3}
            transition={{ duration: 0.7 }}
          >
            Leverage artificial intelligence algorithms to provide users with valuable insights
          </MotionPreset>
        </div>

        <Tabs defaultValue='general' className='gap-13'>
          {/* Tab Navigation */}
          <MotionPreset
            fade
            className='text-center'
            slide={{ direction: 'down', offset: 50 }}
            delay={0.5}
            transition={{ duration: 0.7 }}
          >
            <ScrollArea>
              <TabsList className='mx-auto mb-2 h-auto gap-6 bg-transparent group-data-[orientation=horizontal]/tabs:h-fit md:w-full md:max-w-4xl'>
                {tabs.map(tab => (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    className='bg-muted hover:bg-primary/20 text-foreground hover:text-foreground data-active:bg-primary data-active:hover:bg-primary data-active:text-primary-foreground data-active:hover:text-primary-foreground dark:data-active:bg-primary dark:data-active:text-primary-foreground dark:data-active:hover:text-primary-foreground flex min-w-29 cursor-pointer flex-col gap-4 rounded-md p-6 text-lg font-medium transition-colors duration-300 group-data-horizontal/tabs:after:h-0 data-active:shadow-md *:[svg]:size-8!'
                  >
                    {tab.icon}
                    <span>{tab.name}</span>
                  </TabsTrigger>
                ))}
              </TabsList>
              <ScrollBar orientation='horizontal' />
            </ScrollArea>
          </MotionPreset>

          {/* Tab Content */}
          {tabs.map(tab => (
            <TabsContent key={tab.value} value={tab.value}>
              <div className='mx-auto max-w-4xl'>
                <Accordion
                  multiple
                  defaultValue={tab.faqs.map((_, index) => `item-${index}`)}
                  className='grid grid-cols-1 gap-5 overflow-visible border-0 lg:grid-cols-2 [&>*>*>[data-slot="accordion-content"]]:px-0'
                >
                  {tab.faqs.map((item, index) => (
                    <MotionPreset
                      key={index}
                      fade
                      slide={{ direction: 'down', offset: 30 }}
                      delay={0.2 + index * 0.15}
                      transition={{ duration: 0.6 }}
                    >
                      <AccordionItem
                        value={`item-${index}`}
                        className='border-border bg-card rounded-md border! p-6 transition-shadow duration-200 hover:shadow-sm'
                      >
                        <AccordionPrimitive.Header className='flex'>
                          <AccordionPrimitive.Trigger
                            data-slot='accordion-trigger'
                            className='focus-visible:border-ring focus-visible:ring-ring/50 flex flex-1 items-center gap-3 text-sm font-medium transition-all outline-none focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50'
                          >
                            <IconPlaceholder
                              lucide='PlusIcon'
                              tabler='IconPlus'
                              hugeicons='PlusSignIcon'
                              phosphor='PlusIcon'
                              remixicon='RiAddLine'
                              className='text-primary pointer-events-none block size-5 shrink-0 in-data-open:hidden'
                            />
                            <IconPlaceholder
                              lucide='MinusIcon'
                              tabler='IconMinus'
                              hugeicons='MinusSignIcon'
                              phosphor='MinusIcon'
                              remixicon='RiSubtractLine'
                              className='text-primary pointer-events-none hidden size-5 shrink-0 in-data-open:block'
                            />
                            {item.question}
                          </AccordionPrimitive.Trigger>
                        </AccordionPrimitive.Header>
                        <AccordionContent className='text-muted-foreground pt-2 pb-0 pl-8 text-sm leading-relaxed'>
                          {item.answer}
                        </AccordionContent>
                      </AccordionItem>
                    </MotionPreset>
                  ))}
                </Accordion>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  )
}

export default FAQ
