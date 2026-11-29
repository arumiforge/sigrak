import { PhoneInput } from '@/registry/base/ui/phone-input'
import { Label } from '@/registry/base/ui/label'

const PhoneInputWithLabel = () => {
  return (
    <div className='space-y-2'>
      <Label htmlFor='phone'>Contact Number</Label>
      <PhoneInput id='phone' placeholder='Enter contact number' />
    </div>
  )
}

export default PhoneInputWithLabel
