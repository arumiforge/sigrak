'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Button } from '@/registry/radix/ui/button'
import { Input } from '@/registry/radix/ui/input'
import { InputGroup, InputGroupInput, InputGroupAddon } from '@/registry/radix/ui/input-group'
import { Field, FieldLabel, FieldGroup } from '@/registry/radix/ui/field'

const ResetPasswordForm = () => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false)

  return (
    <form onSubmit={e => e.preventDefault()}>
      <FieldGroup className='gap-4'>
        {/* Email */}
        <Field>
          <FieldLabel className='leading-5' htmlFor='userEmail'>
            Email Address*
          </FieldLabel>
          <Input type='email' id='userEmail' placeholder='Enter your email address' />
        </Field>

        {/* Password */}
        <Field>
          <FieldLabel className='leading-5' htmlFor='password'>
            New Password*
          </FieldLabel>
          <InputGroup>
            <InputGroupInput
              id='password'
              type={isPasswordVisible ? 'text' : 'password'}
              placeholder='••••••••••••••••'
            />
            <InputGroupAddon align='inline-end' className='pr-1.5'>
              <Button
                variant='ghost'
                size='icon'
                onClick={() => setIsPasswordVisible(prevState => !prevState)}
                className='text-muted-foreground rounded-l-none hover:bg-transparent'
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
        </Field>

        {/* Confirm Password */}
        <Field>
          <FieldLabel className='leading-5' htmlFor='confirmPassword'>
            Confirm Password*
          </FieldLabel>
          <InputGroup>
            <InputGroupInput
              id='confirmPassword'
              type={isConfirmPasswordVisible ? 'text' : 'password'}
              placeholder='••••••••••••••••'
            />
            <InputGroupAddon align='inline-end' className='pr-1.5'>
              <Button
                variant='ghost'
                size='icon'
                onClick={() => setIsConfirmPasswordVisible(prevState => !prevState)}
                className='text-muted-foreground rounded-l-none hover:bg-transparent'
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
        </Field>

        <Field>
          <Button className='w-full' type='submit'>
            Set New Password
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}

export default ResetPasswordForm
