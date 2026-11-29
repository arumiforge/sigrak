import { Slider } from '@/registry/radix/ui/slider'

const SliderDemo = () => {
  return <Slider defaultValue={[75]} max={100} step={1} className='mx-auto w-full max-w-xs' />
}

export default SliderDemo
