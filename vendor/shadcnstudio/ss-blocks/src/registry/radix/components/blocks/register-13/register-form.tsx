'use client'

// React Imports
import { useState, type ComponentProps, type FormEvent } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'

// Util Imports
import { cn } from '@/lib/utils'

const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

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
    <form onSubmit={handleSubmit} noValidate>
      <FieldGroup className='gap-4'>
        <Field className='gap-2'>
          <FieldLabel htmlFor='username'>Username*</FieldLabel>
          <Input type='text' id='username' placeholder='Enter your username' />
        </Field>

        <Field className='gap-2'>
          <FieldLabel htmlFor='userEmail'>Email address*</FieldLabel>
          <Input
            type='email'
            id='userEmail'
            placeholder='Enter your email address'
            value={email}
            onChange={event => setEmail(event.target.value)}
            aria-invalid={emailError}
          />
          {emailError && (
            <FieldDescription className='text-destructive text-xs'>Enter a valid email address.</FieldDescription>
          )}
        </Field>

        <Field className='w-full gap-2'>
          <FieldLabel className='leading-5' htmlFor='password'>
            Password*
          </FieldLabel>
          <PasswordInput
            id='password'
            placeholder='••••••••••••••••'
            value={password}
            onChange={event => setPassword(event.target.value)}
            aria-invalid={passwordError}
          />
          <FieldDescription className={cn('text-xs', passwordError && 'text-destructive')}>
            {passwordError ? 'Password must be at least 8 characters.' : 'At least 8 characters.'}
          </FieldDescription>
        </Field>

        <Field className='w-full gap-2'>
          <FieldLabel className='leading-5' htmlFor='confirmPassword'>
            Confirm Password*
          </FieldLabel>
          <PasswordInput id='confirmPassword' placeholder='••••••••••••••••' />
        </Field>

        <Field orientation='horizontal' className='flex items-center gap-2'>
          <Checkbox id='rememberMe' />
          <FieldLabel htmlFor='rememberMe' className='max-w-fit'>
            <span className='text-muted-foreground'>I agree to</span> <a href='#'>privacy policy & terms</a>
          </FieldLabel>
        </Field>

        <Field>
          <Button className='w-full' type='submit'>
            Sign Up to Shadcn Studio
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}

export default RegisterForm
