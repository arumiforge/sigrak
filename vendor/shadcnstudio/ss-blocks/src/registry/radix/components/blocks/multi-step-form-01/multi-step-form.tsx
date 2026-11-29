'use client'

import { Fragment } from 'react'

import * as Stepperize from '@stepperize/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

import AccountDetailsStep from '@/components/shadcn-studio/blocks/multi-step-form-01/account-details-step'
import PersonalInformationStep from '@/components/shadcn-studio/blocks/multi-step-form-01/personal-information-step'
import BillingStep from '@/components/shadcn-studio/blocks/multi-step-form-01/billing-step'
import CompleteStep from '@/components/shadcn-studio/blocks/multi-step-form-01/complete-step'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'

const { useStepper } = Stepperize.defineStepper(
  {
    id: 'multi-step-1-account-details',
    title: 'Account Details',
    description: 'Setup Account Details',
    icon: (
      <IconPlaceholder
        lucide='HomeIcon'
        tabler='IconHome'
        hugeicons='Home03Icon'
        phosphor='HouseIcon'
        remixicon='RiHome4Line'
      />
    )
  },
  {
    id: 'multi-step-1-personal-info',
    title: 'Personal Information',
    description: 'Add Personal Info',
    icon: (
      <IconPlaceholder
        lucide='UserIcon'
        tabler='IconUser'
        hugeicons='User02Icon'
        phosphor='UserIcon'
        remixicon='RiUserLine'
      />
    )
  },
  {
    id: 'multi-step-1-billing',
    title: 'Billing',
    description: 'Payment Details',
    icon: (
      <IconPlaceholder
        lucide='LinkIcon'
        tabler='IconLink'
        hugeicons='Link01Icon'
        phosphor='LinkIcon'
        remixicon='RiLinksLine'
      />
    )
  },
  {
    id: 'multi-step-1-complete',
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
    <div className='flex w-full max-w-200 flex-col gap-12'>
      <nav aria-label='Multi Steps'>
        <ScrollArea className='relative w-full'>
          <ol className='flex items-center justify-between gap-y-4 max-md:flex-col max-md:items-start xl:gap-x-8'>
            {stepper.state.all
              .filter(step => step.id !== 'multi-step-1-complete')
              .map((step, index, array) => (
                <Fragment key={step.id}>
                  <li>
                    <Button
                      variant='ghost'
                      className='h-auto shrink-0 cursor-pointer gap-2 rounded-md bg-transparent! p-0!'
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
                      <div className='flex flex-col items-start'>
                        <span className='text-base font-medium'>{step.title}</span>
                        <span className='text-muted-foreground text-sm'>{step.description}</span>
                      </div>
                    </Button>
                  </li>
                  {index < array.length - 1 && (
                    <li className='max-md:hidden'>
                      <IconPlaceholder
                        lucide='ChevronRightIcon'
                        tabler='IconChevronRight'
                        hugeicons='ArrowRight01Icon'
                        phosphor='CaretRightIcon'
                        remixicon='RiArrowRightSLine'
                        className='text-foreground size-4'
                      />
                    </li>
                  )}
                </Fragment>
              ))}
          </ol>
          <ScrollBar orientation='horizontal' />
        </ScrollArea>
      </nav>
      <div className='flex flex-col gap-6'>
        {stepper.flow.switch({
          'multi-step-1-account-details': () => <AccountDetailsStep stepper={stepper} />,
          'multi-step-1-personal-info': () => <PersonalInformationStep stepper={stepper} />,
          'multi-step-1-billing': () => <BillingStep stepper={stepper} />,
          'multi-step-1-complete': () => <CompleteStep stepper={stepper} />
        })}
      </div>
    </div>
  )
}

export default MultiStepForm
