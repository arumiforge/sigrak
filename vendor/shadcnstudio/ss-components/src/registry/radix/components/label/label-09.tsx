import { Label } from '@/registry/radix/ui/label'
import { Input } from '@/registry/radix/ui/input'
import { Button } from '@/registry/radix/ui/button'

const LabelForm = () => {
  return (
    <div className='w-full max-w-sm space-y-4'>
      <div className='space-y-2'>
        <Label htmlFor='name'>Name</Label>
        <Input id='name' placeholder='Enter your name' />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='email'>Email</Label>
        <Input id='email' placeholder='Enter your email' />
      </div>
      <Button type='submit' className='w-full'>
        Submit
      </Button>
    </div>
  )
}

export default LabelForm
