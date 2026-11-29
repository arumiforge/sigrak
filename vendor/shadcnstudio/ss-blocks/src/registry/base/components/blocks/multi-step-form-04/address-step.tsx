import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import type { StepperType } from '@/components/shadcn-studio/blocks/multi-step-form-04/multi-step-form'

const states = [
  { value: null, label: 'Select State' },
  { value: 'ny', label: 'New York' },
  { value: 'ca', label: 'California' },
  { value: 'tx', label: 'Texas' },
  { value: 'fl', label: 'Florida' }
]

const AddressStep = ({ stepper }: { stepper: StepperType }) => {
  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col items-start gap-1'>
        <h2 className='text-base font-semibold'>Address</h2>
        <p className='text-muted-foreground text-sm'>Enter Your Address Details.</p>
      </div>
      <div className='grid grid-cols-1 gap-6 sm:grid-cols-2'>
        <div className='flex flex-col items-start gap-2 sm:col-span-2'>
          <Label htmlFor='multi-step-4-address-line'>Address</Label>
          <Textarea id='multi-step-4-address-line' placeholder='123 Main St, Apt 4B' rows={3} />
        </div>
        <div className='flex flex-col items-start gap-2'>
          <Label htmlFor='multi-step-4-address-landmark'>Landmark</Label>
          <Input id='multi-step-4-address-landmark' placeholder='Near Central Park' />
        </div>
        <div className='flex flex-col items-start gap-2'>
          <Label htmlFor='multi-step-4-address-pincode'>Pincode</Label>
          <Input id='multi-step-4-address-pincode' placeholder='10001' />
        </div>
        <div className='flex flex-col items-start gap-2'>
          <Label htmlFor='multi-step-4-address-city'>City</Label>
          <Input id='multi-step-4-address-city' placeholder='New York' />
        </div>
        <div className='flex flex-col items-start gap-2'>
          <Label htmlFor='multi-step-4-address-state'>State</Label>
          <Select items={states}>
            <SelectTrigger id='multi-step-4-address-state' className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {states.map(state => (
                  <SelectItem key={state.value} value={state.value}>
                    {state.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className='flex justify-between gap-4'>
        <Button variant='secondary' onClick={() => stepper.navigation.prev()}>
          <IconPlaceholder
            lucide='ArrowLeftIcon'
            tabler='IconArrowLeft'
            hugeicons='ArrowLeft02Icon'
            phosphor='ArrowLeftIcon'
            remixicon='RiArrowLeftLine'
          />
          Previous
        </Button>
        <Button onClick={() => stepper.navigation.next()}>
          Next
          <IconPlaceholder
            lucide='ArrowRightIcon'
            tabler='IconArrowRight'
            hugeicons='ArrowRight02Icon'
            phosphor='ArrowRightIcon'
            remixicon='RiArrowRightLine'
          />
        </Button>
      </div>
    </div>
  )
}

export default AddressStep
