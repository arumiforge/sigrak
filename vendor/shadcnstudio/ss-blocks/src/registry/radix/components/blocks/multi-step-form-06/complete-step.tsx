// Component Imports
import { Button } from '@/components/ui/button'

const CompleteStep = ({
  title,
  correct,
  total,
  onReset
}: {
  title: string
  correct: number
  total: number
  onReset: () => void
}) => {
  return (
    <div className='flex min-h-145 flex-col items-center justify-center gap-6 rounded-xl border p-8 text-center'>
      <div className='flex flex-col items-center gap-1'>
        <h1 className='text-2xl font-semibold'>Quiz Completed</h1>
        <p className='text-muted-foreground'>
          You scored {correct} out of {total} on &ldquo;{title}&rdquo;.
        </p>
      </div>
      <Button onClick={onReset}>Retake Quiz</Button>
    </div>
  )
}

export default CompleteStep
