import { Checkbox } from '@/registry/base/ui/checkbox'
import { Label } from '@/registry/base/ui/label'

const LabelDemoCheckbox = () => {
  return (
    <div className='flex gap-2'>
      <Checkbox id='terms' />
      <Label htmlFor='terms'>Accept terms and conditions</Label>
    </div>
  )
}

export default LabelDemoCheckbox
