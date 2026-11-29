import { Avatar, AvatarFallback, AvatarImage } from '@/registry/base/ui/avatar'
import { Button } from '@/registry/base/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/registry/base/ui/tooltip'

const TooltipAvatarDemo = () => {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button variant='outline' size='sm'>
            Avatar
          </Button>
        }
      />
      <TooltipContent>
        <div className='flex items-center gap-1.5'>
          <Avatar className='size-5'>
            <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-5.png' alt='Hallie Richards' />
            <AvatarFallback className='text-xs'>HR</AvatarFallback>
          </Avatar>
          <p className='font-medium'>Hallie Richards</p>
        </div>
      </TooltipContent>
    </Tooltip>
  )
}

export default TooltipAvatarDemo
