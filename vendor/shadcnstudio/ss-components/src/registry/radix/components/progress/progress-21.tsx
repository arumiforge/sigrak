import { Field, FieldLabel } from '@/registry/radix/ui/field'
import { Progress } from '@/registry/radix/ui/progress'

const ProgressStripedDemo = () => {
  return (
    <div className='flex w-[70%] flex-col gap-4 max-sm:w-full'>
      {/* Green with Stripe animation */}
      <Field key='green'>
        <FieldLabel htmlFor='progress-green'>
          <span>Green</span>
          <span className='ml-auto'>40%</span>
        </FieldLabel>
        <Progress
          value={40}
          id='progress-green'
          className='*:data-[slot=progress-indicator]:animate-progress-bar-stripes h-2 bg-green-600/20 *:data-[slot=progress-indicator]:bg-green-600 *:data-[slot=progress-indicator]:bg-[linear-gradient(45deg,rgba(255,255,255,0.28)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.28)_50%,rgba(255,255,255,0.28)_75%,transparent_75%,transparent)] *:data-[slot=progress-indicator]:bg-size-[0.75rem_0.75rem] dark:bg-green-400/20 dark:*:data-[slot=progress-indicator]:bg-green-400'
        />
      </Field>

      {/* Amber with Stripe animation */}
      <Field key='amber'>
        <FieldLabel htmlFor='progress-amber'>
          <span>Amber</span>
          <span className='ml-auto'>60%</span>
        </FieldLabel>
        <Progress
          value={60}
          id='progress-amber'
          className='*:data-[slot=progress-indicator]:animate-progress-bar-stripes h-2 bg-amber-600/20 *:data-[slot=progress-indicator]:bg-amber-600 *:data-[slot=progress-indicator]:bg-[linear-gradient(45deg,rgba(255,255,255,0.28)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.28)_50%,rgba(255,255,255,0.28)_75%,transparent_75%,transparent)] *:data-[slot=progress-indicator]:bg-size-[0.75rem_0.75rem] dark:bg-amber-400/20 dark:*:data-[slot=progress-indicator]:bg-amber-400'
        />
      </Field>

      {/* Sky with Stripe animation */}
      <Field key='sky'>
        <FieldLabel htmlFor='progress-sky'>
          <span>Sky</span>
          <span className='ml-auto'>80%</span>
        </FieldLabel>
        <Progress
          value={80}
          id='progress-sky'
          className='*:data-[slot=progress-indicator]:animate-progress-bar-stripes h-2 bg-sky-600/20 *:data-[slot=progress-indicator]:bg-sky-600 *:data-[slot=progress-indicator]:bg-[linear-gradient(45deg,rgba(255,255,255,0.28)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.28)_50%,rgba(255,255,255,0.28)_75%,transparent_75%,transparent)] *:data-[slot=progress-indicator]:bg-size-[0.75rem_0.75rem] dark:bg-sky-400/20 dark:*:data-[slot=progress-indicator]:bg-sky-400'
        />
      </Field>

      {/* Destructive with Stripe animation */}
      <Field key='destructive'>
        <FieldLabel htmlFor='progress-destructive'>
          <span>Destructive</span>
          <span className='ml-auto'>50%</span>
        </FieldLabel>
        <Progress
          value={50}
          id='progress-destructive'
          className='bg-destructive/20 *:data-[slot=progress-indicator]:bg-destructive *:data-[slot=progress-indicator]:animate-progress-bar-stripes h-2 *:data-[slot=progress-indicator]:bg-[linear-gradient(45deg,rgba(255,255,255,0.28)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.28)_50%,rgba(255,255,255,0.28)_75%,transparent_75%,transparent)] *:data-[slot=progress-indicator]:bg-size-[0.75rem_0.75rem]'
        />
      </Field>
    </div>
  )
}

export default ProgressStripedDemo
