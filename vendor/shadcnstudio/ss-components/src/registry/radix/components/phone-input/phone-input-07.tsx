import { PhoneInput } from '@/registry/radix/ui/phone-input'
import { Label } from '@/registry/radix/ui/label'

const PhoneInputWithDefaultValue = () => {
  return (
    <div className='space-y-2'>
      <Label htmlFor='phone'>Pre-filled Phone Input</Label>
      <PhoneInput value='+12125551234' placeholder='Enter phone number' />
    </div>
  )
}

export default PhoneInputWithDefaultValue
