import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/registry/radix/ui/badge'

const BadgeFailedDemo = () => {
  return (
    <Badge
      variant='outline'
      className='border-destructive text-destructive [a]:hover:bg-destructive/10 [a]:hover:text-destructive/90 rounded-sm'
    >
      <IconPlaceholder
        lucide='BanIcon'
        tabler='IconBan'
        hugeicons='UnavailableIcon'
        phosphor='ProhibitIcon'
        remixicon='RiProhibitedLine'
        className='size-3'
      />
      Failed
    </Badge>
  )
}

export default BadgeFailedDemo
