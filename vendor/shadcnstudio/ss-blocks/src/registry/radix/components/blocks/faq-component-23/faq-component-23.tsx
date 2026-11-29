'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { MotionPreset } from '@/components/ui/motion-preset'

type FAQItem = {
  question: string
  answer: string
}

type FAQCategory = {
  title: string
  faqs: FAQItem[]
}

type FAQComponentProps = {
  faqCategories: FAQCategory[]
}

const FAQ = ({ faqCategories }: FAQComponentProps) => {
  const [openValues, setOpenValues] = useState<string[]>(() =>
    faqCategories.map((_, categoryIndex) => `faq-${categoryIndex}-1`)
  )

  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='relative mx-auto max-w-7xl space-y-8 px-4 sm:space-y-12 sm:px-6 lg:space-y-16 lg:px-8'>
        <div className='flex flex-col gap-4'>
          <Badge variant='ghost' className='text-primary w-fit p-0 text-sm font-medium uppercase hover:bg-transparent'>
            FAQ
          </Badge>
          <h2 className='text-2xl font-semibold tracking-tight md:text-3xl lg:text-4xl'>Looking for answers?</h2>
          <p className='text-muted-foreground max-w-3xl text-lg'>
            Real feedback from students who&apos;ve learned new skills and grown with our courses. Their success stories
            inspire others to join and thrive.
          </p>
        </div>

        <div className='grid items-start gap-7 lg:grid-cols-2'>
          {faqCategories.map((category, categoryIndex) => (
            <MotionPreset
              key={category.title}
              fade
              slide={{ direction: 'down', offset: 50 }}
              delay={categoryIndex < 2 ? 0 : 0.25}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className='border-border bg-background overflow-hidden rounded-lg border sm:h-full'
            >
              <h3 className='border-border text-foreground border-b px-5 py-3 text-xl font-medium lg:text-2xl'>
                {category.title}
              </h3>

              <Accordion
                type='single'
                className='w-full p-5 py-1'
                value={openValues[categoryIndex]}
                onValueChange={value => {
                  if (!value) return

                  setOpenValues(prev => prev.map((v, i) => (i === categoryIndex ? value : v)))
                }}
              >
                {category.faqs.map((item, itemIndex) => (
                  <AccordionItem
                    key={item.question}
                    value={`faq-${categoryIndex}-${itemIndex + 1}`}
                    className='border-none'
                  >
                    <AccordionTrigger className='py-4 text-base font-medium hover:no-underline *:data-[slot=accordion-trigger-icon]:hidden'>
                      {item.question}
                      <span className='text-muted-foreground relative ml-auto size-4 shrink-0 max-sm:mt-1 max-sm:ml-3'>
                        <IconPlaceholder
                          lucide='PlusIcon'
                          tabler='IconPlus'
                          hugeicons='PlusSignIcon'
                          phosphor='PlusIcon'
                          remixicon='RiAddLine'
                          className='absolute inset-0 size-4 transition-all duration-200 ease-out group-aria-expanded/accordion-trigger:scale-75 group-aria-expanded/accordion-trigger:rotate-90 group-aria-expanded/accordion-trigger:opacity-0'
                        />
                        <IconPlaceholder
                          lucide='MinusIcon'
                          tabler='IconMinus'
                          hugeicons='MinusSignIcon'
                          phosphor='MinusIcon'
                          remixicon='RiSubtractLine'
                          className='absolute inset-0 size-4 scale-75 -rotate-90 opacity-0 transition-all duration-200 ease-out group-aria-expanded/accordion-trigger:scale-100 group-aria-expanded/accordion-trigger:rotate-0 group-aria-expanded/accordion-trigger:opacity-100'
                        />
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className='text-muted-foreground px-1 pb-4 text-base leading-6 font-normal'>
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </MotionPreset>
          ))}
        </div>
      </div>
    </section>
  )
}

export default FAQ
