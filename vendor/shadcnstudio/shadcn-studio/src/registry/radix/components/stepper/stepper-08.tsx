'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  Stepper,
  StepperItem,
  StepperTrigger,
  StepperIndicator,
  StepperSeparator,
  StepperNav,
  StepperTitle,
  StepperPanel,
  StepperContent
} from '@/registry/radix/ui/stepper'
import { Button } from '@/registry/radix/ui/button'
import { cn } from '@/registry/radix/lib/utils'

const steps = [
  {
    id: 'details',
    title: 'Details',
    description: 'Enter the required details for this step',
    icon: (
      <IconPlaceholder
        lucide='FileTextIcon'
        tabler='IconFileText'
        hugeicons='File02Icon'
        phosphor='FileTextIcon'
        remixicon='RiFileTextLine'
      />
    )
  },
  {
    id: 'review',
    title: 'Review',
    description: 'Confirm your information and choices',
    icon: (
      <IconPlaceholder
        lucide='EyeIcon'
        tabler='IconEye'
        hugeicons='ViewIcon'
        phosphor='EyeIcon'
        remixicon='RiEyeLine'
      />
    )
  },
  {
    id: 'done',
    title: 'Done',
    description: 'All set - review completed',
    icon: (
      <IconPlaceholder
        lucide='CheckCircleIcon'
        tabler='IconCircleCheck'
        hugeicons='CheckmarkCircle04Icon'
        phosphor='CheckCircleIcon'
        remixicon='RiCheckboxCircleLine'
      />
    )
  }
]

const StepperVerticalDemo = () => {
  const [current, setCurrent] = useState(steps[0].id)

  const currentIndex = steps.findIndex(s => s.id === current)
  const goNext = () => setCurrent(steps[Math.min(currentIndex + 1, steps.length - 1)].id)
  const goBack = () => setCurrent(steps[Math.max(currentIndex - 1, 0)].id)

  const [submitted, setSubmitted] = useState(false)

  const handleNext = () => {
    if (currentIndex === steps.length - 1) {
      alert('Stepper submitted')
      setSubmitted(true)
    } else {
      goNext()
    }
  }

  return (
    <div className='flex items-center justify-center'>
      <Stepper
        steps={steps}
        value={current}
        onValueChange={v => {
          if (!submitted) setCurrent(v)
        }}
        className='flex flex-col items-center justify-center gap-6'
        orientation='horizontal'
      >
        <StepperNav>
          {steps.map((step, index) => (
            <StepperItem key={index} stepId={step.id} completed={submitted} className='relative flex-1'>
              <StepperTrigger
                className={cn('flex flex-col gap-2.5', submitted ? 'pointer-events-none' : '')}
                aria-disabled={submitted}
              >
                <StepperIndicator
                  className={
                    submitted
                      ? 'data-[state=completed]:bg-green-600/20 data-[state=completed]:text-green-600 dark:data-[state=completed]:bg-green-400/20 dark:data-[state=completed]:text-green-400'
                      : ''
                  }
                >
                  {index + 1}
                </StepperIndicator>
                <StepperTitle className={`${submitted ? 'text-muted-foreground' : ''}`}>{step.title}</StepperTitle>
              </StepperTrigger>
              {steps.length > index + 1 && (
                <StepperSeparator
                  className={cn(
                    'absolute inset-x-0 top-2 right-[calc(-50%+18px)] left-[calc(50%+18px)]',
                    submitted
                      ? 'group-data-[state=completed]/step:bg-green-600/40 dark:group-data-[state=completed]/step:bg-green-400/40'
                      : ''
                  )}
                />
              )}
            </StepperItem>
          ))}
        </StepperNav>
        <StepperPanel className='w-xs text-center text-sm sm:w-xl'>
          {steps.map(step => (
            <StepperContent key={step.id} value={step.id}>
              <div className='bg-muted border-primary/15 flex flex-col items-center gap-4 rounded-lg border-2 border-dashed p-4 md:p-8'>
                <div className='space-y-2'>
                  <h3 className='text-muted-foreground text-lg font-medium'>{step.title}</h3>
                  <p className='text-muted-foreground text-sm'>{step.description}</p>
                </div>

                <div className='w-full'>
                  <div className='text-muted-foreground flex h-20 items-center justify-center'>
                    <span className='text-base'>{step.title} content</span>
                  </div>

                  <div className='mt-6 flex items-center justify-between'>
                    {!submitted && (
                      <Button
                        onClick={goBack}
                        disabled={currentIndex === 0}
                        variant={currentIndex === 0 ? 'secondary' : 'default'}
                      >
                        <IconPlaceholder
                          lucide='ArrowLeftIcon'
                          tabler='IconArrowLeft'
                          hugeicons='ArrowLeft02Icon'
                          phosphor='ArrowLeftIcon'
                          remixicon='RiArrowLeftLine'
                          className='size-4'
                        />{' '}
                        Back
                      </Button>
                    )}

                    <Button onClick={handleNext} className='ml-auto'>
                      {currentIndex === steps.length - 1 ? (
                        <>Submit</>
                      ) : (
                        <>
                          Next{' '}
                          <IconPlaceholder
                            lucide='ArrowRightIcon'
                            tabler='IconArrowRight'
                            hugeicons='ArrowRight02Icon'
                            phosphor='ArrowRightIcon'
                            remixicon='RiArrowRightLine'
                            className='size-4'
                          />
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </StepperContent>
          ))}
        </StepperPanel>
      </Stepper>
    </div>
  )
}

export default StepperVerticalDemo
