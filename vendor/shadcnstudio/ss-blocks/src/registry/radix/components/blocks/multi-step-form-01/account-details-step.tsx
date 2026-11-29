'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupInput, InputGroupAddon } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import type { StepperType } from '@/components/shadcn-studio/blocks/multi-step-form-01/multi-step-form'

const AccountDetailsStep = ({ stepper }: { stepper: StepperType }) => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false)

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col items-start gap-1'>
        <h2 className='text-2xl font-semibold'>Account Information</h2>
        <p className='text-muted-foreground'>Enter Your Account Details</p>
      </div>
      <div className='grid grid-cols-1 gap-6 sm:grid-cols-2'>
        <div className='flex flex-col items-start gap-2'>
          <Label htmlFor='multi-step-account-username' className='leading-5'>
            Username
          </Label>
          <Input id='multi-step-account-username' placeholder='John Doe' className='input-lg' />
        </div>
        <div className='flex flex-col items-start gap-2'>
          <Label htmlFor='multi-step-account-email' className='leading-5'>
            Email
          </Label>
          <Input id='multi-step-account-email' type='email' placeholder='john.doe@example.com' className='input-lg' />
        </div>
        <div className='flex flex-col items-start gap-2'>
          <Label htmlFor='multi-step-account-password' className='leading-5'>
            Password
          </Label>
          <InputGroup className='h-9 w-full'>
            <InputGroupInput
              id='multi-step-account-password'
              type={isPasswordVisible ? 'text' : 'password'}
              placeholder='Password'
            />
            <InputGroupAddon align='inline-end' className='pr-1.5'>
              <Button
                variant='ghost'
                size='icon'
                onClick={() => setIsPasswordVisible(prevState => !prevState)}
                className='text-muted-foreground focus-visible:ring-ring/50 hover:bg-transparent'
              >
                {isPasswordVisible ? (
                  <IconPlaceholder
                    lucide='EyeOffIcon'
                    tabler='IconEyeOff'
                    hugeicons='ViewOffSlashIcon'
                    phosphor='EyeSlashIcon'
                    remixicon='RiEyeOffLine'
                  />
                ) : (
                  <IconPlaceholder
                    lucide='EyeIcon'
                    tabler='IconEye'
                    hugeicons='ViewIcon'
                    phosphor='EyeIcon'
                    remixicon='RiEyeLine'
                  />
                )}
                <span className='sr-only'>{isPasswordVisible ? 'Hide password' : 'Show password'}</span>
              </Button>
            </InputGroupAddon>
          </InputGroup>
        </div>
        <div className='flex flex-col items-start gap-2'>
          <Label htmlFor='multi-step-account-confirm-password' className='leading-5'>
            Confirm Password
          </Label>
          <InputGroup className='h-9 w-full'>
            <InputGroupInput
              id='multi-step-account-confirm-password'
              type={isConfirmPasswordVisible ? 'text' : 'password'}
              placeholder='Confirm Password'
            />
            <InputGroupAddon align='inline-end' className='pr-1.5'>
              <Button
                variant='ghost'
                size='icon'
                onClick={() => setIsConfirmPasswordVisible(prevState => !prevState)}
                className='text-muted-foreground focus-visible:ring-ring/50 hover:bg-transparent'
              >
                {isConfirmPasswordVisible ? (
                  <IconPlaceholder
                    lucide='EyeOffIcon'
                    tabler='IconEyeOff'
                    hugeicons='ViewOffSlashIcon'
                    phosphor='EyeSlashIcon'
                    remixicon='RiEyeOffLine'
                  />
                ) : (
                  <IconPlaceholder
                    lucide='EyeIcon'
                    tabler='IconEye'
                    hugeicons='ViewIcon'
                    phosphor='EyeIcon'
                    remixicon='RiEyeLine'
                  />
                )}
                <span className='sr-only'>{isConfirmPasswordVisible ? 'Hide password' : 'Show password'}</span>
              </Button>
            </InputGroupAddon>
          </InputGroup>
        </div>
        <div className='flex flex-col items-start gap-2 sm:col-span-2'>
          <Label htmlFor='multi-step-account-profile-link' className='leading-5'>
            Profile Link
          </Label>
          <Input id='multi-step-account-profile-link' type='url' placeholder='johndoe/profile' className='input-lg' />
        </div>
      </div>
      <div className='flex justify-between gap-4'>
        <Button
          variant='secondary'
          size='lg'
          onClick={() => stepper.navigation.prev()}
          disabled={stepper.state.isFirst}
        >
          <IconPlaceholder
            lucide='ArrowLeftIcon'
            tabler='IconArrowLeft'
            hugeicons='ArrowLeft02Icon'
            phosphor='ArrowLeftIcon'
            remixicon='RiArrowLeftLine'
          />
          Previous
        </Button>
        <Button size='lg' onClick={() => stepper.navigation.next()}>
          Next
          <IconPlaceholder
            lucide='ArrowRightIcon'
            tabler='IconArrowRight'
            hugeicons='ArrowRight02Icon'
            phosphor='ArrowRightIcon'
            remixicon='RiArrowRightLine'
          />
        </Button>
      </div>
    </div>
  )
}

export default AccountDetailsStep
