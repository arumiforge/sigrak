import { Button } from '@/components/ui/button'
import { Field, FieldLabel, FieldDescription, FieldGroup } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

const ResetPasswordForm = () => {
  return (
    <form className='space-y-4' onSubmit={e => e.preventDefault()}>
      <FieldGroup className='gap-4'>
        {/* New Password */}
        <Field className='gap-2'>
          <FieldLabel htmlFor='password'>New password</FieldLabel>
          <Input id='password' type='password' autoComplete='new-password' placeholder='Enter new password' />
          <FieldDescription className='text-xs'>At least 8 characters.</FieldDescription>
        </Field>

        {/* Confirm Password */}
        <Field className='gap-2'>
          <FieldLabel htmlFor='confirmPassword'>Confirm new password</FieldLabel>
          <Input id='confirmPassword' type='password' autoComplete='new-password' placeholder='Re-enter new password' />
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
