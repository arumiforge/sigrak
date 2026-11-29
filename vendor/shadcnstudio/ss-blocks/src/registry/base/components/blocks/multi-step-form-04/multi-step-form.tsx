'use client'

import { Fragment } from 'react'

import * as Stepperize from '@stepperize/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Separator } from '@/components/ui/separator'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

import FormWizardAccountSVG from '@/assets/svg/form-wizard-account'
import FormWizardPersonalInfoSVG from '@/assets/svg/form-wizard-personal-info'
import FormWizardAddressSVG from '@/assets/svg/form-wizard-address'
import FormWizardSocialLinkSVG from '@/assets/svg/form-wizard-social-link'
import FormWizardReviewSVG from '@/assets/svg/form-wizard-review'
import AccountDetailsStep from '@/components/shadcn-studio/blocks/multi-step-form-04/account-details-step'
import PersonalInfoStep from '@/components/shadcn-studio/blocks/multi-step-form-04/personal-info-step'
import AddressStep from '@/components/shadcn-studio/blocks/multi-step-form-04/address-step'
import SocialLinksStep from '@/components/shadcn-studio/blocks/multi-step-form-04/social-links-step'
import ReviewSubmitStep from '@/components/shadcn-studio/blocks/multi-step-form-04/review-submit-step'
import CompleteStep from '@/components/shadcn-studio/blocks/multi-step-form-04/complete-step'

const { useStepper } = Stepperize.defineStepper(
  { id: 'multi-step-4-account', title: 'Account Details', icon: FormWizardAccountSVG },
  { id: 'multi-step-4-personal-info', title: 'Personal Info', icon: FormWizardPersonalInfoSVG },
  { id: 'multi-step-4-address', title: 'Address Info', icon: FormWizardAddressSVG },
  { id: 'multi-step-4-social-links', title: 'Social Links', icon: FormWizardSocialLinkSVG },
  { id: 'multi-step-4-review', title: 'Review & Submit', icon: FormWizardReviewSVG },
  { id: 'multi-step-4-complete', title: 'Submitted', icon: <></> }
)

export type StepperType = ReturnType<typeof useStepper>

const MultiStepForm = () => {
  const stepper = useStepper()
  const currentStep = stepper.lookup.getIndex(stepper.state.current.data.id)

  return (
    <Card className='py-4 sm:py-6'>
      <CardContent className='gap-0 px-4 md:px-6 lg:px-8'>
        <nav aria-label='Multi Steps'>
          <ol className='flex justify-center gap-x-6 gap-y-6 max-sm:flex-col sm:items-center lg:gap-x-12'>
            {stepper.state.all
              .filter(step => step.id !== 'multi-step-4-complete')
              .map((step, index, array) => (
                <Fragment key={step.id}>
                  <li>
                    <div
                      className={cn(
                        'flex h-auto w-full shrink-0 cursor-pointer items-center justify-start gap-5 sm:flex-col',
                        {
                          'text-muted-foreground hover:text-muted-foreground': index > currentStep,
                          'text-foreground': index <= currentStep
                        }
                      )}
                      onClick={() => stepper.navigation.goTo(step.id)}
                    >
                      <step.icon className='size-14' />
                      <span className='text-center text-base font-medium'>{step.title}</span>
                    </div>
                  </li>
                  {index < array.length - 1 && (
                    <li className='max-sm:hidden'>
                      <IconPlaceholder
                        lucide='ChevronRightIcon'
                        tabler='IconChevronRight'
                        hugeicons='ArrowRight01Icon'
                        phosphor='CaretRightIcon'
                        remixicon='RiArrowRightSLine'
                        className='size-4.5 shrink-0'
                      />
                    </li>
                  )}
                </Fragment>
              ))}
          </ol>
        </nav>
        <Separator className='my-6' />
        {stepper.flow.switch({
          'multi-step-4-account': () => <AccountDetailsStep stepper={stepper} />,
          'multi-step-4-personal-info': () => <PersonalInfoStep stepper={stepper} />,
          'multi-step-4-address': () => <AddressStep stepper={stepper} />,
          'multi-step-4-social-links': () => <SocialLinksStep stepper={stepper} />,
          'multi-step-4-review': () => <ReviewSubmitStep stepper={stepper} />,
          'multi-step-4-complete': () => <CompleteStep stepper={stepper} />
        })}
      </CardContent>
    </Card>
  )
}

export default MultiStepForm
