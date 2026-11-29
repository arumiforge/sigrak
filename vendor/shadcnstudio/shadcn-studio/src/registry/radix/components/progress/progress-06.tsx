import { Field, FieldLabel } from '@/registry/radix/ui/field'
import { Progress } from '@/registry/radix/ui/progress'

const ProgressGradientDemo = () => {
  return (
    <div className='flex w-full flex-col gap-4'>
      {/* Progress Bar with Gradient Animation */}
      <Field>
        <div className='flex items-baseline justify-between'>
          <FieldLabel htmlFor='progress-download'>Uploading...</FieldLabel>
          <span className='text-sm font-medium tabular-nums'>70%</span>
        </div>
        <Progress
          value={70}
          id='progress-download'
          className='*:data-[slot=progress-indicator]:from-muted *:data-[slot=progress-indicator]:via-muted/70 *:data-[slot=progress-indicator]:to-primary *:data-[slot=progress-indicator]:rounded-l-full *:data-[slot=progress-indicator]:bg-linear-to-r'
        />
      </Field>

      {/* Progress Bar with Moving Gradient Animation */}
      <Field>
        <div className='flex items-baseline justify-between'>
          <FieldLabel htmlFor='progress-download-animated'>Processing files</FieldLabel>
          <span className='text-sm font-medium tabular-nums'>70%</span>
        </div>
        <Progress
          value={70}
          id='progress-download-animated'
          className='*:data-[slot=progress-indicator]:animate-gradient-flow *:data-[slot=progress-indicator]:from-primary *:data-[slot=progress-indicator]:via-muted/70 *:data-[slot=progress-indicator]:to-primary *:data-[slot=progress-indicator]:rounded-l-full *:data-[slot=progress-indicator]:bg-linear-to-r *:data-[slot=progress-indicator]:bg-size-[200%_100%]'
        />
      </Field>
    </div>
  )
}

export default ProgressGradientDemo
