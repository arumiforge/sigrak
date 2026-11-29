import { Label } from '@/registry/radix/ui/label'
import { RadioGroup, RadioGroupItem } from '@/registry/radix/ui/radio-group'

const RadioGroupSizesDemo = () => {
  return (
    <RadioGroup defaultValue='default' className='flex items-center gap-4'>
      <div className='flex items-center gap-2'>
        <RadioGroupItem value='default' id='size-default' />
        <Label htmlFor='size-default'>Default</Label>
      </div>
      <div className='flex items-center gap-2'>
        <RadioGroupItem
          value='medium'
          id='size-medium'
          className='size-5 [&_[data-slot=radio-group-indicator]>span]:size-2.5'
        />
        <Label htmlFor='size-medium'>Medium</Label>
      </div>
      <div className='flex items-center gap-2'>
        <RadioGroupItem
          value='large'
          id='size-large'
          className='size-6 [&_[data-slot=radio-group-indicator]>span]:size-3'
        />
        <Label htmlFor='size-large'>Large</Label>
      </div>
    </RadioGroup>
  )
}

export default RadioGroupSizesDemo
