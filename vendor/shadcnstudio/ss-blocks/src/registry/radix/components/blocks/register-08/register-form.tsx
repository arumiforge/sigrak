'use client'

// React Imports
import { useState, type FormEvent } from 'react'

// Component Imports
import { Button } from '@/components/ui/button'
import { Field, FieldLabel, FieldDescription, FieldGroup } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

// Util Imports
import { cn } from '@/lib/utils'

const RegisterForm = () => {
  const [passwordError, setPasswordError] = useState(false)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const password = String(new FormData(event.currentTarget).get('password') ?? '')

    setPasswordError(password.length < 8)
  }

  return (
    <form className='space-y-4' onSubmit={handleSubmit} noValidate>
      <FieldGroup className='gap-4'>
        {/* Full Name */}
        <Field className='gap-2'>
          <FieldLabel htmlFor='name'>Full name</FieldLabel>
          <Input id='name' name='name' autoComplete='name' placeholder='Ada Lovelace' />
        </Field>

        {/* Work Email */}
        <Field className='gap-2'>
          <FieldLabel htmlFor='email'>Work email</FieldLabel>
          <Input type='email' id='email' name='email' autoComplete='email' placeholder='you@company.com' />
        </Field>

        {/* Password */}
        <Field className='gap-2'>
          <FieldLabel htmlFor='password'>Password</FieldLabel>
          <Input
            id='password'
            name='password'
            type='password'
            placeholder='Enter your password'
            autoComplete='new-password'
            minLength={8}
            aria-invalid={passwordError}
          />
          <FieldDescription className={cn('text-xs', passwordError && 'text-destructive')}>
            {passwordError ? 'Password must be at least 8 characters.' : 'At least 8 characters.'}
          </FieldDescription>
        </Field>

        <Field>
          <Button className='w-full' type='submit'>
            Create account
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}

export default RegisterForm
