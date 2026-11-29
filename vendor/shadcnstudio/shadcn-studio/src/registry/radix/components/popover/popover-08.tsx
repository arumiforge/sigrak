import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/registry/radix/ui/popover'
import { Textarea } from '@/registry/radix/ui/textarea'

const PopoverFeedbackDemo = () => {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant='outline' size='icon'>
          <IconPlaceholder
            lucide='MessageCircleIcon'
            tabler='IconMessageCircle'
            hugeicons='MessageIcon'
            phosphor='ChatCircleIcon'
            remixicon='RiChat3Line'
          />
          <span className='sr-only'>Feedback</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-80'>
        <div className='grid gap-2'>
          <div className='font-medium'>Feedback</div>
          <Textarea placeholder='Type your message here.' className='max-h-56' />
          <div className='grid w-full grid-cols-2 gap-2'>
            <Button size='sm'>Send</Button>
            <Button variant='secondary' size='sm'>
              Cancel
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export default PopoverFeedbackDemo
