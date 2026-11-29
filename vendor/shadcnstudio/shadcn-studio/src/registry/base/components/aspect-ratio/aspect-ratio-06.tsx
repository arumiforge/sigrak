import { AspectRatio } from '@/registry/base/ui/aspect-ratio'

const AspectRatioDemo = () => {
  return (
    <div className='flex w-full max-w-sm flex-col items-center gap-4'>
      <AspectRatio ratio={3 / 2} className='bg-muted flex w-full max-w-sm items-center justify-center rounded-lg'>
        <p className='text-xl font-medium md:text-3xl'>3:2</p>
      </AspectRatio>
      <p className='text-muted-foreground text-xs'>3:2 Aspect Ratio.</p>
    </div>
  )
}

export default AspectRatioDemo
