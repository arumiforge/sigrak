import { Button } from '@/registry/radix/ui/button'

const ButtonActionsDemo = () => {
  return (
    <div className='flex flex-wrap items-center gap-4'>
      <Button variant='secondary'>Cancel</Button>
      <Button>Save Changes</Button>
    </div>
  )
}

export default ButtonActionsDemo
