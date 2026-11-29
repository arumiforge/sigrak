'use client'

import * as Stepperize from '@stepperize/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

import DealTypeStep from '@/components/shadcn-studio/blocks/multi-step-form-02/deal-type-step'
import DealDetailsStep from '@/components/shadcn-studio/blocks/multi-step-form-02/deal-details-step'
import DealUsageStep from '@/components/shadcn-studio/blocks/multi-step-form-02/deal-usage-step'
import ReviewCompleteStep from '@/components/shadcn-studio/blocks/multi-step-form-02/review-complete-step'
import CompleteStep from '@/components/shadcn-studio/blocks/multi-step-form-02/complete-step'

const { useStepper } = Stepperize.defineStepper(
  {
    id: 'multi-step-2-deal-type',
    title: 'Deal Type',
    description: 'Choose type of deal',
    icon: (
      <IconPlaceholder
        lucide='TagIcon'
        tabler='IconTag'
        hugeicons='Tag01Icon'
        phosphor='TagIcon'
        remixicon='RiPriceTag3Line'
      />
    )
  },
  {
    id: 'multi-step-2-deal-details',
    title: 'Deal Details',
    description: 'Provide deal details',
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
    id: 'multi-step-2-deal-usage',
    title: 'Deal Usage',
    description: 'Limitations & Offers',
    icon: (
      <IconPlaceholder
        lucide='CreditCardIcon'
        tabler='IconCreditCard'
        hugeicons='CreditCardIcon'
        phosphor='CreditCardIcon'
        remixicon='RiBankCardLine'
      />
    )
  },
  {
    id: 'multi-step-2-review-complete',
    title: 'Review & Complete',
    description: 'Launch a deal!',
    icon: (
      <IconPlaceholder
        lucide='RocketIcon'
        tabler='IconRocket'
        hugeicons='Rocket01Icon'
        phosphor='RocketIcon'
        remixicon='RiRocketLine'
      />
    )
  },
  {
    id: 'multi-step-2-complete',
    title: 'Submitted',
    description: 'Form Submitted',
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
)

export type StepperType = ReturnType<typeof useStepper>

const MultiStepForm = () => {
  const stepper = useStepper()
  const currentStep = stepper.lookup.getIndex(stepper.state.current.data.id)

  return (
    <Card className='gap-0 p-0 md:grid md:max-lg:grid-cols-5 lg:grid-cols-4'>
      <CardContent className='col-span-5 p-6 max-md:border-b md:border-r md:max-lg:col-span-2 lg:col-span-1'>
        <nav aria-label='Multi Steps'>
          <ol className='flex flex-col justify-between gap-x-2 gap-y-4'>
            {stepper.state.all
              .filter(step => step.id !== 'multi-step-2-complete')
              .map((step, index) => (
                <li key={step.id}>
                  <Button
                    variant='ghost'
                    className='h-auto w-full shrink-0 cursor-pointer justify-start gap-2 rounded bg-transparent! p-0!'
                    onClick={() => stepper.navigation.goTo(step.id)}
                  >
                    <Avatar className='size-9.5 after:border-none'>
                      <AvatarFallback
                        className={cn('text-foreground *:[svg]:size-4', {
                          'bg-primary text-primary-foreground shadow-sm': index <= currentStep
                        })}
                      >
                        {step.icon}
                      </AvatarFallback>
                    </Avatar>
                    <div className='flex flex-col items-start gap-0.5'>
                      <span>{step.title}</span>
                      <span className='text-muted-foreground text-sm font-normal'>{step.description}</span>
                    </div>
                  </Button>
                </li>
              ))}
          </ol>
        </nav>
      </CardContent>
      {stepper.flow.switch({
        'multi-step-2-deal-type': () => <DealTypeStep stepper={stepper} />,
        'multi-step-2-deal-details': () => <DealDetailsStep stepper={stepper} />,
        'multi-step-2-deal-usage': () => <DealUsageStep stepper={stepper} />,
        'multi-step-2-review-complete': () => <ReviewCompleteStep stepper={stepper} />,
        'multi-step-2-complete': () => <CompleteStep stepper={stepper} />
      })}
    </Card>
  )
}

export default MultiStepForm
