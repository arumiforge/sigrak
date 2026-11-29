import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/registry/base/ui/badge'

const BadgeLinkDemo = () => {
  return (
    <Badge render={<a href='#' />} className='focus-visible:ring-ring/50 focus-visible:ring-2 focus-visible:outline-0'>
      Link{' '}
      <IconPlaceholder
        lucide='ArrowRightIcon'
        tabler='IconArrowRight'
        hugeicons='ArrowRight02Icon'
        phosphor='ArrowRightIcon'
        remixicon='RiArrowRightLine'
        className='size-3'
      />
    </Badge>
  )
}

export default BadgeLinkDemo
