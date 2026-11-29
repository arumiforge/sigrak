import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { ButtonGroup } from '@/registry/radix/ui/button-group'

const ButtonGroupDownloadDemo = () => {
  return (
    <ButtonGroup>
      <Button variant='outline'>
        <IconPlaceholder
          lucide='DownloadIcon'
          tabler='IconDownload'
          hugeicons='Download01Icon'
          phosphor='DownloadSimpleIcon'
          remixicon='RiDownload2Line'
        />
        Download
      </Button>
      <Button variant='outline'>15K</Button>
    </ButtonGroup>
  )
}

export default ButtonGroupDownloadDemo
