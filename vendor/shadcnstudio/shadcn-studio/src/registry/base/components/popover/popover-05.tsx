import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/base/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/registry/base/ui/popover'

const PopoverAboutDemo = () => {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant='outline' size='icon' />}>
        <IconPlaceholder
          lucide='InfoIcon'
          tabler='IconInfoCircle'
          hugeicons='InformationCircleIcon'
          phosphor='InfoIcon'
          remixicon='RiInformationLine'
        />
        <span className='sr-only'>About Shadcn Studio</span>
      </PopoverTrigger>
      <PopoverContent className='w-80'>
        <div className='grid gap-4'>
          <div className='space-y-1.5 text-center'>
            <div className='text-lg font-semibold'>About Shadcn Studio</div>
            <p className='text-muted-foreground text-sm'>
              Welcome to Shadcn Studio - your toolkit for building sleek, customizable UI components with ease!
            </p>
          </div>
          <Button
            size='sm'
            nativeButton={false}
            render={
              <a
                href='https://shadcnstudio.com/docs/getting-started/introduction'
                target='_blank'
                rel='noopener noreferrer'
              >
                Learn More
              </a>
            }
          ></Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export default PopoverAboutDemo
