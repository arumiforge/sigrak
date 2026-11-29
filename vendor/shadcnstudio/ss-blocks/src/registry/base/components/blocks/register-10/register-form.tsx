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

const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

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

const RegisterForm = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitted, setIsSubmitted] = useState(false)

  const emailError = isSubmitted && !isValidEmail(email)
  const passwordError = isSubmitted && password.length < 8

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSubmitted(true)
  }

  return (
    <form className='space-y-4' onSubmit={handleSubmit} noValidate>
      <FieldGroup className='gap-4'>
        <Field className='gap-2'>
          <FieldLabel htmlFor='name' className='text-foreground'>
            Full name
          </FieldLabel>
          <Input
            className='placeholder:text-muted-foreground border-foreground/15 bg-background/40 focus-visible:border-foreground/30 dark:border-foreground/20 dark:bg-foreground/5 dark:focus-visible:border-foreground/40 h-10 px-3 focus-visible:ring-0'
            id='name'
            name='name'
            autoComplete='name'
            placeholder='Ada Lovelace'
          />
        </Field>

        <Field className='gap-2'>
          <FieldLabel htmlFor='email' className='text-foreground'>
            Work email
          </FieldLabel>
          <Input
            className='placeholder:text-muted-foreground border-foreground/15 bg-background/40 focus-visible:border-foreground/30 dark:border-foreground/20 dark:bg-foreground/5 dark:focus-visible:border-foreground/40 h-10 px-3 focus-visible:ring-0'
            type='email'
            id='email'
            name='email'
            autoComplete='email'
            placeholder='you@company.com'
            value={email}
            onChange={event => setEmail(event.target.value)}
            aria-invalid={emailError}
          />
          {emailError && (
            <FieldDescription className='text-destructive text-xs'>Enter a valid email address.</FieldDescription>
          )}
        </Field>

        <Field className='gap-2'>
          <FieldLabel htmlFor='password' className='text-foreground'>
            Password
          </FieldLabel>
          <PasswordInput
            id='password'
            name='password'
            placeholder='Enter your password'
            autoComplete='new-password'
            value={password}
            onChange={event => setPassword(event.target.value)}
            aria-invalid={passwordError}
          />
          <FieldDescription className={cn('text-muted-foreground text-xs', passwordError && 'text-destructive')}>
            {passwordError ? 'Password must be at least 8 characters.' : 'At least 8 characters.'}
          </FieldDescription>
        </Field>

        <Field>
          <Button className='w-full dark:bg-neutral-200 dark:text-neutral-900 dark:hover:bg-neutral-300' type='submit'>
            Create account
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}

export default RegisterForm
