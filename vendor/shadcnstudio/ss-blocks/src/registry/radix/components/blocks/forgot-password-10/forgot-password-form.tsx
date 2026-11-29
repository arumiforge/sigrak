// Component Imports
import { Button } from '@/components/ui/button'
import { Field, FieldLabel, FieldGroup } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

const ForgotPasswordForm = () => {
  return (
    <form onSubmit={e => e.preventDefault()}>
      <FieldGroup className='gap-4'>
        {/* Email */}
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

        <Field>
          <Button className='w-full dark:bg-neutral-200 dark:text-neutral-900 dark:hover:bg-neutral-300' type='submit'>
            Send reset link
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}

export default ForgotPasswordForm
