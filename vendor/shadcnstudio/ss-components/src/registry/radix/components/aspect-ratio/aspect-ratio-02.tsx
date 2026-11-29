import { AspectRatio } from '@/registry/radix/ui/aspect-ratio'

const AspectRatioDemo = () => {
  return (
    <div className='flex w-full max-w-sm flex-col items-center gap-4'>
      <AspectRatio ratio={9 / 16} className='bg-muted flex items-center justify-center rounded-lg'>
        <p className='text-xl font-medium md:text-3xl'>9:16</p>
      </AspectRatio>
      <p className='text-muted-foreground text-xs'>9:16 Aspect Ratio.</p>
    </div>
  )
}

export default AspectRatioDemo
