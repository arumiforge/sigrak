import { useId } from 'react'

import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/registry/radix/ui/input-otp'
import { Label } from '@/registry/radix/ui/label'

const InputOTPFilledDemo = () => {
  const id = useId()

  return (
    <div className='space-y-3'>
      <Label htmlFor={id}>Input OTP filled</Label>
      <InputOTP id={id} maxLength={4}>
        <InputOTPGroup className='*:data-[slot=input-otp-slot]:bg-muted gap-2 *:data-[slot=input-otp-slot]:rounded-lg *:data-[slot=input-otp-slot]:border-transparent'>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
          <InputOTPSlot index={3} />
        </InputOTPGroup>
      </InputOTP>
    </div>
  )
}

export default InputOTPFilledDemo
