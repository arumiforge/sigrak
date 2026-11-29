'use client'

// React Imports
import { useState, type ComponentProps } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'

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

const LoginForm = () => {
  return (
    <form onSubmit={e => e.preventDefault()}>
      <FieldGroup className='gap-4'>
        <Field className='gap-2'>
          <FieldLabel htmlFor='email'>Email</FieldLabel>
          <Input type='email' id='email' autoComplete='email' placeholder='you@company.com' />
        </Field>

        <Field className='gap-2'>
          <div className='flex items-center justify-between gap-2'>
            <FieldLabel htmlFor='password'>Password</FieldLabel>
            <a href='#' className='text-muted-foreground text-xs text-nowrap hover:underline'>
              Forgot password?
            </a>
          </div>
          <PasswordInput id='password' placeholder='Enter your password' autoComplete='current-password' />
        </Field>

        <Field orientation='horizontal' className='flex items-center gap-2'>
          <Checkbox id='rememberMe' />
          <FieldLabel htmlFor='rememberMe' className='text-muted-foreground max-w-fit'>
            Remember me for 30 days
          </FieldLabel>
        </Field>

        <Field>
          <Button className='w-full' type='submit'>
            Sign in
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}

export default LoginForm
