'use client'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  Stepper,
  StepperItem,
  StepperTrigger,
  StepperIndicator,
  StepperSeparator,
  StepperNav
} from '@/registry/radix/ui/stepper'

const steps = [{ id: '1' }, { id: '2' }, { id: '3' }]

const StepperCheckDemo = () => {
  return (
    <Stepper
      steps={steps}
      className='flex items-center max-md:w-xs md:w-full md:max-w-xl'
      defaultValue={steps[1].id}
      indicators={{
        completed: (
          <IconPlaceholder
            lucide='CircleCheckBigIcon'
            tabler='IconCircleCheck'
            hugeicons='CheckmarkCircle04Icon'
            phosphor='CheckCircleIcon'
            remixicon='RiCheckboxCircleLine'
            className='size-5'
          />
        )
      }}
    >
      <StepperNav>
        {steps.map((step, idx) => (
          <StepperItem key={step.id} stepId={step.id} loading={false}>
            <StepperTrigger className='p-0'>
              <StepperIndicator className='flex items-center justify-center'>{idx + 1}</StepperIndicator>
            </StepperTrigger>
            {idx < steps.length - 1 && <StepperSeparator className='h-0.5 flex-1' />}
          </StepperItem>
        ))}
      </StepperNav>
    </Stepper>
  )
}

export default StepperCheckDemo
