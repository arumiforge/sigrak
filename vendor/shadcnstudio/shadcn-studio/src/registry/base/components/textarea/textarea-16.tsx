import { useId } from 'react'

import { Button } from '@/registry/base/ui/button'
import { Label } from '@/registry/base/ui/label'
import { Textarea } from '@/registry/base/ui/textarea'

const TextareaWithButtonDemo = () => {
  const id = useId()

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id}>Textarea with button</Label>
      <Textarea id={id} placeholder='Type your feedback here' />
      <Button size='sm'>Submit Feedback</Button>
    </div>
  )
}

export default TextareaWithButtonDemo
