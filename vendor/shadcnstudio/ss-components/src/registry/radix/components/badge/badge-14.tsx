import { Badge } from '@/registry/radix/ui/badge'

const BadgeGradientDemo = () => {
  return (
    <Badge className='rounded-sm border-transparent bg-linear-to-r from-indigo-500 to-pink-500 bg-size-[105%] bg-center text-white'>
      Gradient
    </Badge>
  )
}

export default BadgeGradientDemo
