import { Field, FieldDescription, FieldLabel } from '@/registry/radix/ui/field'
import { Progress } from '@/registry/radix/ui/progress'

const ProgressLabelDemo = () => {
  return (
    <div className='flex w-full flex-col gap-4'>
      {/* Progress bar with percentage */}
      <Field>
        <FieldLabel htmlFor='progress-download'>
          <span>Downloading...</span>
          <span className='ml-auto'>64%</span>
        </FieldLabel>
        <Progress value={64} id='progress-download' className='transition-all duration-300' />
        <FieldDescription>design-system-v1.zip</FieldDescription>
      </Field>

      {/* Progress bar with MB */}
      <Field>
        <FieldLabel htmlFor='progress-download-MB'>
          <span>Downloading...</span>
          <span className='ml-auto'>3.4 MB /5 MB</span>
        </FieldLabel>
        <Progress value={64} id='progress-download-MB' className='transition-all duration-300' />
        <FieldDescription>design-system-v2.zip</FieldDescription>
      </Field>
    </div>
  )
}

export default ProgressLabelDemo
