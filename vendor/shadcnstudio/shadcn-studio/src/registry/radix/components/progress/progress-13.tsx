import { Field, FieldLabel } from '@/registry/radix/ui/field'
import { Progress } from '@/registry/radix/ui/progress'

const ProgressLabelsWithinDemo = () => {
  return (
    <div className='flex w-full flex-col gap-4'>
      {/* 25% */}
      <Field className='relative w-full'>
        <FieldLabel htmlFor='progress-25' className='sr-only'>
          Progress 25%
        </FieldLabel>
        <Progress id='progress-25' value={25} className='h-4' />
        <div
          aria-hidden='true'
          className='text-primary-foreground pointer-events-none absolute inset-y-0 left-0 flex w-[25%]! items-center justify-center text-xs font-medium'
        >
          25%
        </div>
      </Field>

      {/* 50% */}
      <Field className='relative w-full'>
        <FieldLabel htmlFor='progress-50' className='sr-only'>
          Progress 50%
        </FieldLabel>
        <Progress id='progress-50' value={50} className='h-4' />
        <div
          aria-hidden='true'
          className='text-primary-foreground pointer-events-none absolute inset-y-0 left-0 flex w-[50%]! items-center justify-center text-xs font-medium'
        >
          50%
        </div>
      </Field>

      {/* 75% */}
      <Field className='relative w-full'>
        <FieldLabel htmlFor='progress-75' className='sr-only'>
          Progress 75%
        </FieldLabel>
        <Progress id='progress-75' value={75} className='h-4' />
        <div
          aria-hidden='true'
          className='text-primary-foreground pointer-events-none absolute inset-y-0 left-0 flex w-[75%]! items-center justify-center text-xs font-medium'
        >
          75%
        </div>
      </Field>

      {/* 100% */}
      <Field className='relative w-full'>
        <FieldLabel htmlFor='progress-100' className='sr-only'>
          Progress 100%
        </FieldLabel>
        <Progress id='progress-100' value={100} className='h-4' />
        <div
          aria-hidden='true'
          className='text-primary-foreground pointer-events-none absolute inset-y-0 left-0 flex w-full! items-center justify-center text-xs font-medium'
        >
          100%
        </div>
      </Field>

      <p className='text-muted-foreground text-center text-xs'>
        Inspired by{' '}
        <a
          className='hover:text-foreground underline'
          href='https://flyonui.com/docs/components/progress/#with-labels-horizontal'
          target='_blank'
          rel='noopener noreferrer'
        >
          Flyon UI
        </a>
      </p>
    </div>
  )
}

export default ProgressLabelsWithinDemo
