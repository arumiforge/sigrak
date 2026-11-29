import { Field, FieldLabel } from '@/registry/radix/ui/field'
import { Progress } from '@/registry/radix/ui/progress'

const ProgressHeightDemo = () => {
  return (
    <div className='flex w-full flex-col gap-4'>
      {/* Default progress bar */}
      <Field>
        <FieldLabel htmlFor='progress-default'>
          <span>Default</span>
          <span className='ml-auto'>80%</span>
        </FieldLabel>
        <Progress value={80} id='progress-default' />
      </Field>

      {/* Medium progress bar */}
      <Field>
        <FieldLabel htmlFor='progress-medium'>
          <span>Medium</span>
          <span className='ml-auto'>70%</span>
        </FieldLabel>
        <Progress value={70} id='progress-medium' className='h-2' />
      </Field>

      {/* Large progress bar */}
      <Field>
        <FieldLabel htmlFor='progress-large'>
          <span>Large</span>
          <span className='ml-auto'>50%</span>
        </FieldLabel>
        <Progress value={50} id='progress-large' className='h-3' />
      </Field>

      {/* Extra Large progress bar */}
      <Field>
        <FieldLabel htmlFor='progress-extra-large'>
          <span>Extra Large</span>
          <span className='ml-auto'>30%</span>
        </FieldLabel>
        <Progress value={30} id='progress-extra-large' className='h-4' />
      </Field>
    </div>
  )
}

export default ProgressHeightDemo
