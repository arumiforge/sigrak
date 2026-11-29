import { Slider } from '@/registry/radix/ui/slider'
import { Label } from '@/registry/radix/ui/label'

const SliderDisabledDemo = () => {
  return (
    <div className='flex w-full flex-col'>
      <Label className='font-medium'>Disabled Slider</Label>
      <div className='flex w-full items-center justify-center gap-8'>
        {/* Range Slider Section */}
        <Slider
          defaultValue={[50]}
          max={100}
          step={1}
          className='group w-full max-w-50 *:data-[slot=slider-thumb]:shadow-none *:data-[slot=slider-thumb]:group-hover:ring-0 *:data-[slot=slider-thumb]:hover:ring-0'
          disabled
        />

        {/* Multi-Thumb Slider Section */}
        <Slider
          defaultValue={[50]}
          max={100}
          step={1}
          orientation='vertical'
          className='group *:data-[slot=slider-thumb]:shadow-none *:data-[slot=slider-thumb]:group-hover:ring-0 *:data-[slot=slider-thumb]:hover:ring-0'
          disabled
        />
      </div>
    </div>
  )
}

export default SliderDisabledDemo
