import { Checkbox } from '@/registry/radix/ui/checkbox'
import { Label } from '@/registry/radix/ui/label'

const LabelDemo = () => {
  return (
    <div className='flex gap-2'>
      <Checkbox id='terms' />
      <Label htmlFor='terms'>Accept terms and conditions</Label>
    </div>
  )
}

export default LabelDemo
