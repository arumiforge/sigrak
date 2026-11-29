'use client'

import { useState } from 'react'

import { Accordion as AccordionPrimitive } from 'radix-ui'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Accordion, AccordionContent, AccordionItem } from '@/components/ui/accordion'
import { Card, CardContent } from '@/components/ui/card'
import { MotionPreset } from '@/components/ui/motion-preset'

type FAQItem = {
  question: string
  answer: string
}

type FAQComponentProps = {
  faqItems: FAQItem[]
}

const FAQ = ({ faqItems }: FAQComponentProps) => {
  const [openItem, setOpenItem] = useState('item-1')

  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8'>
        {/* Header */}

        <MotionPreset fade slide={{ direction: 'down', offset: 75 }} transition={{ duration: 0.45 }}>
          <div className='flex flex-col items-center gap-4 text-center'>
            <span className='text-muted-foreground inline-flex w-fit shrink-0 items-center justify-center gap-2 text-base whitespace-nowrap uppercase'>
              <span className='bg-primary size-4 rounded-full' aria-hidden='true' />
              faq
            </span>

            <h2 className='text-2xl font-semibold tracking-tight md:text-3xl lg:text-4xl'>
              Everything You Need to Know Before Your Visit
            </h2>

            <p className='text-muted-foreground text-lg'>
              Common answers to help you feel prepared and confident before your consultation.
            </p>
          </div>
        </MotionPreset>

        {/* FAQ Card */}
        <MotionPreset fade slide={{ direction: 'down', offset: 50 }} delay={0.3} transition={{ duration: 0.7 }}>
          <Card className='mx-auto max-w-5xl shadow-none'>
            <CardContent className='grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3'>
              {/* Left Section - Image */}
              <div className='overflow-hidden rounded-lg'>
                <img
                  src='https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/Faq-images/faq-1.png'
                  alt='faq-image'
                  className='size-full object-cover md:max-lg:h-130'
                />
              </div>

              {/* Right Section - FAQ Accordion */}
              <div className='lg:col-span-2'>
                <Accordion type='single' className='space-y-4 border-0' value={openItem} onValueChange={setOpenItem}>
                  {faqItems.map((item, index) => (
                    <AccordionItem
                      key={index}
                      value={`item-${index + 1}`}
                      className='data-[state=open]:bg-background data-[state=open]:border-primary/20 bg-card rounded-lg border transition-colors duration-200'
                    >
                      <AccordionPrimitive.Header className='flex w-full'>
                        <AccordionPrimitive.Trigger
                          data-slot='accordion-trigger'
                          className='focus-visible:border-ring focus-visible:ring-ring/50 flex w-full flex-1 items-center gap-3 rounded-2xl border border-transparent px-5 py-4 text-left text-sm font-semibold transition-all outline-none focus-visible:ring-3 disabled:pointer-events-none disabled:opacity-50'
                        >
                          <IconPlaceholder
                            lucide='PlusIcon'
                            tabler='IconPlus'
                            hugeicons='PlusSignIcon'
                            phosphor='PlusIcon'
                            remixicon='RiAddLine'
                            className='text-primary pointer-events-none size-4 shrink-0 in-aria-expanded:hidden'
                          />
                          <IconPlaceholder
                            lucide='MinusIcon'
                            tabler='IconMinus'
                            hugeicons='MinusSignIcon'
                            phosphor='MinusIcon'
                            remixicon='RiSubtractLine'
                            className='text-primary pointer-events-none hidden size-4 shrink-0 in-aria-expanded:inline'
                          />
                          <div className='text-base'>{item.question}</div>
                        </AccordionPrimitive.Trigger>
                      </AccordionPrimitive.Header>
                      <AccordionContent className='text-muted-foreground pr-2 pl-12'>{item.answer}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            </CardContent>
          </Card>
        </MotionPreset>
      </div>
    </section>
  )
}

export default FAQ
