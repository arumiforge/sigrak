import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { ButtonGroup } from '@/registry/radix/ui/button-group'

const ButtonGroupDemo = () => {
  return (
    <ButtonGroup className='*:border-primary *:not-last:border-r-primary-foreground/30 *:bg-clip-border'>
      <Button size='icon'>
        <IconPlaceholder
          lucide='FlipHorizontalIcon'
          tabler='IconFlipHorizontal'
          hugeicons='FlipHorizontalIcon'
          phosphor='FlipHorizontalIcon'
          remixicon='RiFlipHorizontalLine'
        />
        <span className='sr-only'>Flip Horizontal</span>
      </Button>
      <Button size='icon'>
        <IconPlaceholder
          lucide='FlipVerticalIcon'
          tabler='IconFlipVertical'
          hugeicons='FlipVerticalIcon'
          phosphor='FlipVerticalIcon'
          remixicon='RiFlipVerticalLine'
        />
        <span className='sr-only'>Flip Vertical</span>
      </Button>
    </ButtonGroup>
  )
}

export default ButtonGroupDemo
