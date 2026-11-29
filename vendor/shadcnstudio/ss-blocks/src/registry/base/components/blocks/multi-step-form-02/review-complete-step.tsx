import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

import MultiStep02ReviewCompleteSVG from '@/assets/svg/multi-step-02-review-complete'
import type { StepperType } from '@/components/shadcn-studio/blocks/multi-step-form-02/multi-step-form'

const ReviewCompleteStep = ({ stepper }: { stepper: StepperType }) => {
  return (
    <CardContent className='col-span-5 flex flex-col gap-6 p-6 md:col-span-3'>
      <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
        <div className='flex flex-col'>
          <p className='mb-1 text-2xl font-semibold'>Almost done! 🚀</p>
          <p className='text-muted-foreground mb-7 text-base'>
            Confirm your deal details information and submit to create it.
          </p>
          <div className='text-muted-foreground flex flex-col gap-4'>
            <div className='flex items-center gap-3'>
              <p className='text-foreground w-30 text-base font-medium'>Deal Type</p>
              <p className='text-base'>Percentage</p>
            </div>
            <div className='flex items-center gap-3'>
              <p className='text-foreground w-30 text-base font-medium'>Amount</p>
              <p className='text-base'>25%</p>
            </div>
            <div className='flex items-center gap-3'>
              <p className='text-foreground w-30 text-base font-medium'>Deal Code</p>
              <Badge className='rounded-full bg-amber-600/10 text-amber-600 focus-visible:ring-amber-600/20 focus-visible:outline-none dark:bg-amber-400/10 dark:text-amber-400 dark:focus-visible:ring-amber-400/40'>
                25PEROFF
              </Badge>
            </div>
            <div className='flex items-center gap-3'>
              <p className='text-foreground w-30 text-base font-medium'>Deal Title</p>
              <p className='text-base'>Black Friday Sale, 25% off</p>
            </div>
            <div className='flex items-center gap-3'>
              <p className='text-foreground w-30 text-base font-medium'>Deal Duration</p>
              <p className='text-base'>2025-07-14 to 2025-07-28</p>
            </div>
            <div className='flex items-center gap-2'>
              <Switch id='confirm-deal-details' />
              <Label htmlFor='confirm-deal-details' className='text-foreground'>
                I have confirmed the deal details
              </Label>
            </div>
          </div>
        </div>
        <div className='flex items-center justify-center'>
          <MultiStep02ReviewCompleteSVG className='opacity-70' />
        </div>
      </div>
      <div className='flex justify-between gap-4'>
        <Button variant='secondary' size='lg' onClick={() => stepper.navigation.prev()}>
          <IconPlaceholder
            lucide='ArrowLeftIcon'
            tabler='IconArrowLeft'
            hugeicons='ArrowLeft02Icon'
            phosphor='ArrowLeftIcon'
            remixicon='RiArrowLeftLine'
          />
          Previous
        </Button>
        <Button
          size='lg'
          onClick={() => stepper.navigation.next()}
          className='bg-green-600 text-white hover:bg-green-600/90 focus-visible:ring-green-600/20 dark:bg-green-400/60 dark:hover:bg-green-400/50 dark:focus-visible:ring-green-400/40'
        >
          Submit
        </Button>
      </div>
    </CardContent>
  )
}

export default ReviewCompleteStep
