import { Field, FieldLabel } from '@/registry/radix/ui/field'
import { Progress } from '@/registry/radix/ui/progress'

const ProgressColorDemo = () => {
  return (
    <div className='flex w-full flex-col gap-3'>
      {/* Progress with different colors */}
      {/* Green */}
      <Field>
        <FieldLabel htmlFor='progress-green'>
          <span>Green</span>
          <span className='ml-auto'>40%</span>
        </FieldLabel>
        <Progress
          value={40}
          id='progress-green'
          className='h-2 bg-green-600/20 *:data-[slot=progress-indicator]:bg-green-600 dark:bg-green-400/20 dark:*:data-[slot=progress-indicator]:bg-green-400'
        />
      </Field>

      {/* Amber */}
      <Field>
        <FieldLabel htmlFor='progress-amber'>
          <span>Amber</span>
          <span className='ml-auto'>60%</span>
        </FieldLabel>
        <Progress
          value={60}
          id='progress-amber'
          className='h-2 bg-amber-600/20 *:data-[slot=progress-indicator]:bg-amber-600 dark:bg-amber-400/20 dark:*:data-[slot=progress-indicator]:bg-amber-400'
        />
      </Field>

      {/* Sky */}
      <Field>
        <FieldLabel htmlFor='progress-sky'>
          <span>Sky</span>
          <span className='ml-auto'>80%</span>
        </FieldLabel>
        <Progress
          value={80}
          id='progress-sky'
          className='h-2 bg-sky-600/20 *:data-[slot=progress-indicator]:bg-sky-600 dark:bg-sky-400/20 dark:*:data-[slot=progress-indicator]:bg-sky-400'
        />
      </Field>

      {/* Destructive */}
      <Field>
        <FieldLabel htmlFor='progress-destructive'>
          <span>Destructive</span>
          <span className='ml-auto'>50%</span>
        </FieldLabel>
        <Progress
          value={50}
          id='progress-destructive'
          className='bg-destructive/20 *:data-[slot=progress-indicator]:bg-destructive h-2'
        />
      </Field>
    </div>
  )
}

export default ProgressColorDemo
