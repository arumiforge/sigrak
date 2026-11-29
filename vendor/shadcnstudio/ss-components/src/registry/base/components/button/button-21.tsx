import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/registry/base/ui/badge'
import { Button } from '@/registry/base/ui/button'

const ButtonMessagesBadgeDemo = () => {
  return (
    <Button variant='outline'>
      <IconPlaceholder
        lucide='MailCheckIcon'
        tabler='IconMailCheck'
        hugeicons='MailCheck'
        phosphor='Envelope'
        remixicon='RiMailCheckLine'
      />
      Messages
      <Badge variant='destructive' className='px-1.5 py-px'>
        99+
      </Badge>
    </Button>
  )
}

export default ButtonMessagesBadgeDemo
