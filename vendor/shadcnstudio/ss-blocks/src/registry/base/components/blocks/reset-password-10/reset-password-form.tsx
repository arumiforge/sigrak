'use client'

// React Imports
import { useState, type ComponentProps, type FormEvent } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

// Util Imports
import { cn } from '@/lib/utils'

const PasswordInput = ({ className, ...props }: Omit<ComponentProps<'input'>, 'type'>) => {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <div className='relative'>
      <Input
        className={cn(
          'placeholder:text-muted-foreground border-foreground/15 bg-background/40 focus-visible:border-foreground/30 dark:border-foreground/20 dark:bg-foreground/5 dark:focus-visible:border-foreground/40 h-10 px-3 focus-visible:ring-0',
          'pr-10',
          className
        )}
        type={isVisible ? 'text' : 'password'}
        {...props}
      />
      <Button
        type='button'
        variant='ghost'
        size='icon'
        aria-label={isVisible ? 'Hide password' : 'Show password'}
        aria-pressed={isVisible}
        onClick={() => setIsVisible(prevState => !prevState)}
        className='text-muted-foreground hover:text-foreground absolute top-0 right-0 h-10 rounded-l-none hover:bg-transparent dark:hover:bg-transparent'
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
    </div>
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
          <FieldLabel htmlFor='password' className='text-foreground'>
            New password
          </FieldLabel>
          <PasswordInput
            id='password'
            autoComplete='new-password'
            placeholder='Enter new password'
            value={password}
            onChange={event => setPassword(event.target.value)}
            aria-invalid={passwordError}
          />
          <FieldDescription className={cn('text-muted-foreground text-xs', passwordError && 'text-destructive')}>
            {passwordError ? 'Password must be at least 8 characters.' : 'At least 8 characters.'}
          </FieldDescription>
        </Field>

        <Field className='gap-2'>
          <FieldLabel htmlFor='confirmPassword' className='text-foreground'>
            Confirm new password
          </FieldLabel>
          <PasswordInput id='confirmPassword' autoComplete='new-password' placeholder='Re-enter new password' />
        </Field>

        <Field>
          <Button className='w-full dark:bg-neutral-200 dark:text-neutral-900 dark:hover:bg-neutral-300' type='submit'>
            Set password
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}

export default ResetPasswordForm
