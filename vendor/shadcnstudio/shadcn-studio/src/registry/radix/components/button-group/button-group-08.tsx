import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { ButtonGroup } from '@/registry/radix/ui/button-group'

const ButtonGroupPreviewDemo = () => {
  return (
    <ButtonGroup>
      <Button variant='outline' asChild>
        <a href='#'>Live preview</a>
      </Button>
      <Button variant='outline' size='icon' asChild>
        <a href='#' rel='noopener noreferrer'>
          <IconPlaceholder
            lucide='ExternalLinkIcon'
            tabler='IconExternalLink'
            hugeicons='LinkSquare02Icon'
            phosphor='ArrowSquareOutIcon'
            remixicon='RiExternalLinkLine'
          />
          <span className='sr-only'>External link</span>
        </a>
      </Button>
    </ButtonGroup>
  )
}

export default ButtonGroupPreviewDemo
