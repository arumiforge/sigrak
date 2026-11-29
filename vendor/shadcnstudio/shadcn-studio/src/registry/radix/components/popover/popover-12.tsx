import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  PopoverHeader,
  PopoverTitle,
  PopoverDescription
} from '@/registry/radix/ui/popover'

const PopoverAboutHimalayasDemo = () => {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant='outline' size='icon'>
          <IconPlaceholder
            lucide='MapPinIcon'
            tabler='IconMapPin'
            hugeicons='Location01Icon'
            phosphor='MapPinIcon'
            remixicon='RiMapPinLine'
          />
          <span className='sr-only'>About Himalayas</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-85 p-0'>
        <div className='flex'>
          <PopoverHeader className='gap-2 p-4'>
            <PopoverTitle className='text-base'>About Himalayas</PopoverTitle>
            <PopoverDescription className='text-xs'>
              The Great Himalayan mountain ranges in the Indian sub-continent region.{' '}
            </PopoverDescription>
            <a
              href='https://en.wikipedia.org/wiki/Himalayas'
              target='_blank'
              rel='noopener noreferrer'
              className='flex w-fit text-xs hover:underline'
            >
              Read more
              <IconPlaceholder
                lucide='ChevronRightIcon'
                tabler='IconChevronRight'
                hugeicons='ArrowRight01Icon'
                phosphor='CaretRightIcon'
                remixicon='RiArrowRightSLine'
                className='size-4'
              />
            </a>
          </PopoverHeader>
          <img
            src='https://lp-cms-production.imgix.net/2021-01/GettyRF_450207051.jpg?height=136'
            alt='the himalayas'
            className='h-34 w-2/5 rounded-r-md object-cover'
          />
        </div>
      </PopoverContent>
    </Popover>
  )
}

export default PopoverAboutHimalayasDemo
