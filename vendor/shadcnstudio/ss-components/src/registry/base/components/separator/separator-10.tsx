import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback } from '@/registry/base/ui/avatar'
import { Button } from '@/registry/base/ui/button'
import { Separator } from '@/registry/base/ui/separator'

const SeparatorVerticalText2Demo = () => {
  return (
    <div className='flex h-72 w-full max-w-sm items-center justify-around'>
      {/* 1. User Avatar */}
      <div className='flex h-full flex-col items-center gap-4'>
        <Separator orientation='vertical' className='mx-auto flex-1' />
        <Avatar className='after:border-none'>
          <AvatarFallback className='bg-primary text-primary-foreground text-sm'>JD</AvatarFallback>
        </Avatar>
        <Separator orientation='vertical' className='mx-auto flex-1' />
      </div>

      {/* 2. Success Status */}
      <div className='flex h-full flex-col items-center gap-4'>
        <Separator orientation='vertical' className='mx-auto flex-1' />
        <Avatar className='after:border-none'>
          <AvatarFallback className='bg-emerald-600/20 text-emerald-600'>
            <IconPlaceholder
              lucide='CheckIcon'
              tabler='IconCheck'
              hugeicons='Tick02Icon'
              phosphor='CheckIcon'
              remixicon='RiCheckLine'
              className='size-4'
            />
          </AvatarFallback>
        </Avatar>
        <Separator orientation='vertical' className='mx-auto flex-1' />
      </div>

      {/* 3. Connection Link */}
      <div className='flex h-full flex-col items-center gap-4'>
        <Separator
          orientation='vertical'
          className='border-border mx-auto flex-1 border-l-2 border-dotted bg-transparent'
        />
        <Button size='icon' variant='outline'>
          <IconPlaceholder
            lucide='Link2Icon'
            tabler='IconLink'
            hugeicons='Link05Icon'
            phosphor='LinkSimpleHorizontalIcon'
            remixicon='RiLink'
            className='size-4'
          />
        </Button>
        <Separator
          orientation='vertical'
          className='border-border mx-auto flex-1 border-l-2 border-dotted bg-transparent'
        />
      </div>

      {/* 4. Time Marker */}
      <div className='flex h-full flex-col items-center gap-4'>
        <Separator
          orientation='vertical'
          className='border-border mx-auto flex-1 border-l-2 border-dashed bg-transparent'
        />
        <Button variant='outline'>
          <IconPlaceholder
            lucide='ClockIcon'
            tabler='IconClock'
            hugeicons='Clock01Icon'
            phosphor='ClockIcon'
            remixicon='RiTimeLine'
            className='size-3.5'
          />
          10:00
        </Button>
        <Separator
          orientation='vertical'
          className='border-border mx-auto flex-1 border-l-2 border-dashed bg-transparent'
        />
      </div>
    </div>
  )
}

export default SeparatorVerticalText2Demo
