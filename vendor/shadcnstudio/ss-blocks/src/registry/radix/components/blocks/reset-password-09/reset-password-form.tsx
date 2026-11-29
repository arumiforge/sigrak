'use client'

// React Imports
import { useState, type ComponentProps, type FormEvent } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'

// Util Imports
import { cn } from '@/lib/utils'

const PasswordInput = ({ id, ...props }: Omit<ComponentProps<'input'>, 'type'>) => {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <InputGroup>
      <InputGroupInput id={id} type={isVisible ? 'text' : 'password'} {...props} />
      <InputGroupAddon align='inline-end' className='pr-1.5'>
        <Button
          type='button'
          variant='ghost'
          size='icon'
          aria-label={isVisible ? 'Hide password' : 'Show password'}
          aria-pressed={isVisible}
          onClick={() => setIsVisible(prevState => !prevState)}
          className='text-muted-foreground rounded-l-none hover:bg-transparent'
        >
          {isVisible ? (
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
        </Button>
      </InputGroupAddon>
    </InputGroup>
  )
}

const ResetPasswordForm = () => {
  const [password, setPassword] = useState('')
  const [isSubmitted, setIsSubmitted] = useState(false)

  const passwordError = isSubmitted && password.length < 8

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSubmitted(true)
  }

  return (
    <form className='space-y-4' onSubmit={handleSubmit} noValidate>
      <FieldGroup className='gap-4'>
        <Field className='gap-2'>
          <FieldLabel htmlFor='password'>New password</FieldLabel>
          <PasswordInput
            id='password'
            autoComplete='new-password'
            placeholder='Enter new password'
            value={password}
            onChange={event => setPassword(event.target.value)}
            aria-invalid={passwordError}
          />
          <FieldDescription className={cn('text-xs', passwordError && 'text-destructive')}>
            {passwordError ? 'Password must be at least 8 characters.' : 'At least 8 characters.'}
          </FieldDescription>
        </Field>

        <Field className='gap-2'>
          <FieldLabel htmlFor='confirmPassword'>Confirm new password</FieldLabel>
          <PasswordInput id='confirmPassword' autoComplete='new-password' placeholder='Re-enter new password' />
        </Field>

        <Field>
          <Button className='w-full' type='submit'>
            Set password
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}

export default ResetPasswordForm
