import { Progress } from '@/registry/radix/ui/progress'

const ProgressVerticalLabelsWithinDemo = () => {
  return (
    <div className='flex h-48 items-end justify-center gap-8'>
      {/* 30% */}
      <div className='relative flex h-full w-4 items-center justify-center overflow-hidden rounded-full'>
        <Progress value={30} className='absolute h-4 w-50 -rotate-90 rounded-none [&>div]:rounded-none' />
        <div
          aria-hidden='true'
          className='text-primary-foreground pointer-events-none absolute inset-x-0 bottom-0 flex h-[30%]! -rotate-90 items-center justify-center text-xs font-medium'
        >
          30%
        </div>
      </div>

      {/* 50% */}
      <div className='relative flex h-full w-4 items-center justify-center overflow-hidden rounded-full'>
        <Progress value={50} className='absolute h-4 w-50 -rotate-90 rounded-none [&>div]:rounded-none' />
        <div
          aria-hidden='true'
          className='text-primary-foreground pointer-events-none absolute inset-x-0 bottom-0 flex h-[50%]! -rotate-90 items-center justify-center text-xs font-medium'
        >
          50%
        </div>
      </div>

      {/* 75% */}
      <div className='relative flex h-full w-4 items-center justify-center overflow-hidden rounded-full'>
        <Progress value={75} className='absolute h-4 w-50 -rotate-90 rounded-none [&>div]:rounded-none' />
        <div
          aria-hidden='true'
          className='text-primary-foreground pointer-events-none absolute inset-x-0 bottom-0 flex h-[75%]! -rotate-90 items-center justify-center text-xs font-medium'
        >
          75%
        </div>
      </div>

      {/* 100% */}
      <div className='relative flex h-full w-4 items-center justify-center overflow-hidden rounded-full'>
        <Progress value={100} className='absolute h-4 w-50 -rotate-90 rounded-none [&>div]:rounded-none' />
        <div
          aria-hidden='true'
          className='text-primary-foreground pointer-events-none absolute inset-x-0 bottom-0 flex h-full! -rotate-90 items-center justify-center text-xs font-medium'
        >
          100%
        </div>
      </div>
    </div>
  )
}

export default ProgressVerticalLabelsWithinDemo
