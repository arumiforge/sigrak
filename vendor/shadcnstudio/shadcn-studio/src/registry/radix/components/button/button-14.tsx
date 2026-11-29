import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'

const ButtonDownloadDemo = () => {
  return (
    <Button variant='outline' className='border-primary dark:border-primary border-dashed shadow-none'>
      <IconPlaceholder
        lucide='DownloadIcon'
        tabler='IconDownload'
        hugeicons='Download01Icon'
        phosphor='DownloadSimpleIcon'
        remixicon='RiDownload2Line'
      />
      Download
    </Button>
  )
}

export default ButtonDownloadDemo
