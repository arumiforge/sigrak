import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarBadge } from '@/registry/radix/ui/avatar'

const BadgeCartDemo = () => {
  return (
    <div className='relative w-fit'>
      <Avatar className='size-9 rounded-sm after:rounded-[inherit]'>
        <AvatarFallback className='rounded-sm'>
          <IconPlaceholder
            lucide='ShoppingCartIcon'
            tabler='IconShoppingCart'
            hugeicons='ShoppingCart01Icon'
            phosphor='ShoppingCartSimpleIcon'
            remixicon='RiShoppingCartLine'
            className='size-5'
          />
        </AvatarFallback>
        <AvatarBadge className='bg-primary -top-2.5 -right-2.5 rounded-full text-xs group-data-[size=default]/avatar:size-5'>
          8
        </AvatarBadge>
      </Avatar>
    </div>
  )
}

export default BadgeCartDemo
