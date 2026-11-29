'use client'

import { useState } from 'react'

import { Accordion as AccordionPrimitive } from '@base-ui/react/accordion'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Accordion, AccordionContent, AccordionItem } from '@/components/ui/accordion'
import { Card, CardContent } from '@/components/ui/card'
import { MotionPreset } from '@/components/ui/motion-preset'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

type FAQItem = {
  question: string
  answer: string
}

type FAQComponentProps = {
  faqItems: FAQItem[]
}

const FAQ = ({ faqItems }: FAQComponentProps) => {
  const [openItems, setOpenItems] = useState<string[]>(['item-1'])

  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='relative mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8'>
        {/* Header */}

        <MotionPreset fade slide={{ direction: 'down', offset: 75 }} transition={{ duration: 0.45 }}>
          <div className='flex flex-col items-center gap-4 text-center'>
            <Badge className='h-auto uppercase' variant='outline'>
              faq
            </Badge>

            <h2 className='text-2xl font-semibold tracking-tight md:text-3xl lg:text-4xl'>
              Everything You Need to Know Before Your Visit
            </h2>

            <p className='text-muted-foreground text-lg'>
              Common answers to help you feel prepared and confident before your consultation.
            </p>
          </div>
        </MotionPreset>

        {/* FAQ Card */}
        <MotionPreset
          fade
          slide={{ direction: 'down', offset: 50 }}
          delay={0.3}
          transition={{ duration: 0.7 }}
          className='mx-auto grid max-w-5xl grid-cols-1 items-stretch gap-6 md:grid-cols-3'
        >
          {/* Left Section  */}
          <div className='bg-muted flex h-fit items-center justify-center self-start overflow-hidden rounded-lg p-6 text-center md:sticky md:top-8'>
            <div className='flex flex-col gap-6'>
              <div className='space-y-2.5'>
                <h4 className='text-xl font-semibold'>We&apos;re Here to Help</h4>
                <p className='text-muted-foreground text-base'>
                  Have questions before booking? Our care team is here to guide you, explain your options, and make your
                  first visit feel simple and comfortable.
                </p>
              </div>
              <Button className='relative overflow-hidden before:absolute before:inset-0 before:rounded-[inherit] before:bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.5)_50%,transparent_75%,transparent_100%)] before:bg-size-[250%_250%,100%_100%] before:bg-position-[200%_0,0_0] before:bg-no-repeat before:transition-[background-position_0s_ease] before:duration-1000 hover:before:bg-position-[-100%_0,0_0] dark:before:bg-[linear-gradient(45deg,transparent_25%,rgba(0,0,0,0.2)_50%,transparent_75%,transparent_100%)]'>
                Explore More
              </Button>
            </div>
          </div>
          <Card className='shadow-none md:col-span-2'>
            <CardContent>
              {/* Right Section - FAQ Accordion */}
              <Accordion
                className='space-y-4 border-0'
                value={openItems}
                onValueChange={value => {
                  if (value.length > 0) setOpenItems(value)
                }}
              >
                {faqItems.map((item, index) => (
                  <AccordionItem
                    key={index}
                    value={`item-${index + 1}`}
                    className='data-open:bg-background data-open:border-primary/20 bg-card rounded-lg border transition-colors duration-200'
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
                          className='text-primary pointer-events-none size-4 shrink-0 in-data-open:hidden'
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
            </CardContent>
          </Card>
        </MotionPreset>
      </div>
    </section>
  )
}

export default FAQ
