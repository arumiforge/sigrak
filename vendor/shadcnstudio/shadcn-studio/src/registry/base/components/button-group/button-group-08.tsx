import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/base/ui/button'
import { ButtonGroup } from '@/registry/base/ui/button-group'

const ButtonGroupPreviewDemo = () => {
  return (
    <ButtonGroup>
      <Button variant='outline' render={<a href='#' />} nativeButton={false}>
        Live preview
      </Button>
      <Button variant='outline' size='icon' render={<a href='#' rel='noopener noreferrer' />} nativeButton={false}>
        <IconPlaceholder
          lucide='ExternalLinkIcon'
          tabler='IconExternalLink'
          hugeicons='LinkSquare02Icon'
          phosphor='ArrowSquareOutIcon'
          remixicon='RiExternalLinkLine'
        />
        <span className='sr-only'>External link</span>
      </Button>
    </ButtonGroup>
  )
}

export default ButtonGroupPreviewDemo
