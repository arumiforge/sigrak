'use client'

// Component Imports
import { Button } from '@/components/ui/button'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'

const TwoFactorAuthenticationForm = () => {
  return (
    <form onSubmit={e => e.preventDefault()}>
      <FieldGroup className='gap-4'>
        <Field className='gap-4'>
          <div className='flex items-center justify-between gap-1'>
            <FieldLabel htmlFor='authCode' className='text-foreground'>
              Verification code
            </FieldLabel>
            <a href='#' className='text-foreground text-sm hover:underline'>
              Use a recovery code
            </a>
          </div>

          <InputOTP id='authCode' maxLength={6} containerClassName='justify-center' pushPasswordManagerStrategy='none'>
            <InputOTPGroup className='*:data-[slot=input-otp-slot]:border-foreground/15 *:data-[slot=input-otp-slot]:bg-background/40 dark:*:data-[slot=input-otp-slot]:border-foreground/20 dark:*:data-[slot=input-otp-slot]:bg-foreground/5 w-full justify-center gap-3 *:data-[slot=input-otp-slot]:rounded-lg *:data-[slot=input-otp-slot]:border'>
              <InputOTPSlot index={0} className='input-size-lg' />
              <InputOTPSlot index={1} className='input-size-lg' />
              <InputOTPSlot index={2} className='input-size-lg' />
              <InputOTPSlot index={3} className='input-size-lg' />
              <InputOTPSlot index={4} className='input-size-lg' />
              <InputOTPSlot index={5} className='input-size-lg' />
            </InputOTPGroup>
          </InputOTP>
        </Field>

        <Field>
          <Button className='w-full dark:bg-neutral-200 dark:text-neutral-900 dark:hover:bg-neutral-300' type='submit'>
            Verify and continue
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}

export default TwoFactorAuthenticationForm
