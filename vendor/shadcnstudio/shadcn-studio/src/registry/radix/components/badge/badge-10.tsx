import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/registry/radix/ui/badge'

const BadgeWithIconDemo = () => {
  return (
    <Badge>
      <IconPlaceholder
        lucide='StarIcon'
        tabler='IconStar'
        hugeicons='StarIcon'
        phosphor='StarIcon'
        remixicon='RiStarLine'
        className='size-3'
      />
      With Icon
    </Badge>
  )
}

export default BadgeWithIconDemo
