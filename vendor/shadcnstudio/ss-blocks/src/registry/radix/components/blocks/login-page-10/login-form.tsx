'use client'

// React Imports
import { useState, type ComponentProps } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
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

const LoginForm = () => {
  return (
    <form onSubmit={e => e.preventDefault()}>
      <FieldGroup className='gap-4'>
        <Field className='gap-2'>
          <FieldLabel htmlFor='email' className='text-foreground'>
            Email
          </FieldLabel>
          <Input
            className='placeholder:text-muted-foreground border-foreground/15 bg-background/40 focus-visible:border-foreground/30 dark:border-foreground/20 dark:bg-foreground/5 dark:focus-visible:border-foreground/40 h-10 px-3 focus-visible:ring-0'
            type='email'
            id='email'
            autoComplete='email'
            placeholder='you@company.com'
          />
        </Field>

        <Field className='gap-2'>
          <div className='flex items-center justify-between gap-2'>
            <FieldLabel htmlFor='password' className='text-foreground'>
              Password
            </FieldLabel>
            <a href='#' className='text-muted-foreground text-xs text-nowrap hover:underline'>
              Forgot password?
            </a>
          </div>
          <PasswordInput id='password' placeholder='Enter your password' autoComplete='current-password' />
        </Field>

        <Field orientation='horizontal' className='flex items-center gap-2'>
          <Checkbox
            id='rememberMe'
            className='data-[state=checked]:border-foreground data-[state=checked]:bg-foreground data-[state=checked]:text-background border-foreground/30 bg-transparent'
          />
          <FieldLabel htmlFor='rememberMe' className='text-muted-foreground max-w-fit'>
            Remember me for 30 days
          </FieldLabel>
        </Field>

        <Field>
          <Button className='w-full dark:bg-neutral-200 dark:text-neutral-900 dark:hover:bg-neutral-300' type='submit'>
            Sign in
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}

export default LoginForm
