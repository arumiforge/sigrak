import type { ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

type FAQ = {
  question: string
  answer: string
}[]

type FAQTab = {
  value: string
  label: string
  icon: ReactElement
  faqs: FAQ
}[]

const FAQ = ({ tabsData }: { tabsData: FAQTab }) => {
  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        {/* FAQ Header */}
        <div className='mb-12 space-y-4 md:mb-16 lg:mb-24'>
          <div className='text-primary text-sm font-medium uppercase'>FAQ&apos;s</div>
          <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>Common Questions We Get</h2>
          <p className='text-muted-foreground text-xl'>
            Here are some frequently asked questions about how AI can enhance user experience.
          </p>
        </div>

        <Tabs defaultValue='general' orientation='vertical'>
          <div className='grid w-full grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-3'>
            {/* Vertical Tabs List */}
            <TabsList className='h-max w-full flex-col gap-2 bg-transparent p-0'>
              {tabsData.map(tab => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className='border-border bg-background text-foreground data-active:border-primary/20 data-active:bg-primary/10 data-active:text-primary dark:data-active:border-primary/20 dark:data-active:bg-primary/10 dark:data-active:text-primary w-full gap-2 rounded-lg px-6 py-2.5 data-active:shadow-none!'
                >
                  {tab.icon}
                  <span className='flex-1 text-start text-base'>{tab.label}</span>
                  <IconPlaceholder
                    lucide='ChevronRightIcon'
                    tabler='IconChevronRight'
                    hugeicons='ArrowRight01Icon'
                    phosphor='CaretRightIcon'
                    remixicon='RiArrowRightSLine'
                    className='size-4 rtl:rotate-180'
                  />
                </TabsTrigger>
              ))}
            </TabsList>

            {/* Tab Content */}
            <div className='lg:col-span-2'>
              {tabsData.map(tab => (
                <TabsContent key={tab.value} value={tab.value} className='mt-0'>
                  <Accordion
                    type='single'
                    collapsible
                    className='w-full overflow-hidden rounded-lg border [&>*>[data-slot="accordion-content"]]:px-0'
                    defaultValue='item-1'
                  >
                    {tab.faqs.map((item, index) => (
                      <AccordionItem key={index} value={`item-${index + 1}`}>
                        <AccordionTrigger className='px-2.5 text-base'>{item.question}</AccordionTrigger>
                        <AccordionContent className='text-muted-foreground px-2.5 text-base'>
                          {item.answer}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </TabsContent>
              ))}
            </div>
          </div>
        </Tabs>
      </div>
    </section>
  )
}

export default FAQ
