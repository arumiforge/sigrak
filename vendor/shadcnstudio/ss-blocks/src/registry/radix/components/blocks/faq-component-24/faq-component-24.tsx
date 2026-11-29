'use client'

// React Imports
import type { ReactElement } from 'react'
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

type FaqItem = {
  question: string
  answer: string
}

type FaqCategory = {
  id: string
  title: string
  description: string
  icon: ReactElement
  questions: FaqItem[]
}

type FAQComponentProps = {
  categories: FaqCategory[]
}

const FAQ = ({ categories }: FAQComponentProps) => {
  const [search, setSearch] = useState('')

  const filteredCategories = categories.map(category => ({
    ...category,
    questions: category.questions.filter(item => item.question.toLowerCase().includes(search.toLowerCase()))
  }))

  const defaultCategory = categories[0]?.id

  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:space-y-24 lg:px-8'>
        <div className='space-y-6 md:space-y-8 lg:space-y-10'>
          {/* Header */}
          <div className='bg-muted space-y-4 rounded-md px-6 py-12 text-center'>
            <Badge className='text-sm font-normal' variant='outline'>
              FAQ&apos;s
            </Badge>
            <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>Frequently Asked Questions</h2>
            <p className='text-muted-foreground mb-8 text-lg'>
              Find quick answers about our features, security, billing, and support before reaching out to our team.
            </p>
            <div className='mx-auto flex max-w-sm gap-3 max-sm:flex-col max-sm:items-center'>
              <Input
                type='text'
                placeholder='Search for a question'
                value={search}
                onChange={e => setSearch(e.target.value)}
                className='bg-background flex-1'
              />
              <Button className='text-base max-sm:w-full'>Search</Button>
            </div>
          </div>
          {/* FAQ List */}
          <Tabs defaultValue={defaultCategory} orientation='vertical'>
            <div className='grid w-full grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-3'>
              {/* Vertical Tabs List */}
              <div className='flex flex-col items-center justify-between'>
                <TabsList className='h-max w-full flex-col gap-2 bg-transparent p-0'>
                  {categories.map(category => (
                    <TabsTrigger
                      key={category.id}
                      value={category.id}
                      className='border-border bg-background text-foreground data-active:border-primary/20 data-active:bg-muted data-active:text-primary dark:data-active:border-primary/20 dark:data-active:bg-primary/10 dark:data-active:text-primary w-full gap-2 rounded-lg px-6 py-2.5 data-active:shadow-none!'
                    >
                      {category.icon}
                      <span className='flex-1 text-start text-base'>{category.title}</span>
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
                <img
                  src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/faq/image-7.png'
                  alt='FAQ illustration'
                  loading='lazy'
                  className='hidden transition-transform duration-300 hover:scale-110 lg:block'
                />
              </div>
              {/* Tab Content */}
              <div className='lg:col-span-2'>
                {filteredCategories.map(category => (
                  <TabsContent key={category.id} value={category.id} className='mt-0 space-y-4'>
                    <div className='flex min-h-10 items-center justify-start gap-4'>
                      <Avatar size='lg' className='bg-primary/10 rounded-md border shadow-none after:border-0'>
                        <AvatarFallback className='text-foreground rounded-md'>{category.icon}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h2 className='font-medium'>{category.title}</h2>
                        <p className='text-muted-foreground text-sm'>{category.description}</p>
                      </div>
                    </div>
                    {category.questions.length > 0 ? (
                      <Accordion
                        type='single'
                        collapsible
                        className='w-full overflow-hidden rounded-lg border [&>*>[data-slot="accordion-content"]]:px-0'
                        defaultValue='item-1'
                      >
                        {category.questions.map((item, index) => (
                          <AccordionItem key={item.question} value={`item-${index + 1}`}>
                            <AccordionTrigger className='px-2.5 text-base'>{item.question}</AccordionTrigger>
                            <AccordionContent className='text-muted-foreground px-2.5 text-base'>
                              {item.answer}
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    ) : (
                      <p className='text-muted-foreground rounded-lg border px-2.5 py-4 text-base'>
                        No questions match your search in this category.
                      </p>
                    )}
                  </TabsContent>
                ))}
              </div>
            </div>
          </Tabs>
        </div>
      </div>
    </section>
  )
}

export default FAQ
