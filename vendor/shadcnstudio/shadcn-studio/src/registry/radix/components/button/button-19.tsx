import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'

const ButtonPublishDemo = () => {
  return (
    <Button variant='outline' className='h-11 rounded-full px-2'>
      <span className='bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-full'>
        <IconPlaceholder
          lucide='ShareIcon'
          tabler='IconShare2'
          hugeicons='Share03Icon'
          phosphor='ExportIcon'
          remixicon='RiShare2Line'
        />
      </span>
      Publish
    </Button>
  )
}

export default ButtonPublishDemo
