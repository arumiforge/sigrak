import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/registry/radix/ui/badge'
import { Button } from '@/registry/radix/ui/button'

const IconButtonBadgeDemo = () => {
  return (
    <Button variant='outline' size='icon' className='relative'>
      <IconPlaceholder
        lucide='MailCheckIcon'
        tabler='IconMailCheck'
        hugeicons='MailCheck'
        phosphor='Envelope'
        remixicon='RiMailCheckLine'
      />
      <span className='sr-only'>Messages</span>
      <Badge variant='destructive' className='absolute -top-2.5 -right-2.5 min-w-5 px-1 tabular-nums'>
        8
      </Badge>
    </Button>
  )
}

export default IconButtonBadgeDemo
