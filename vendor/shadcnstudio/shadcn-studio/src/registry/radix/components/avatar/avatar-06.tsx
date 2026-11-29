import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback } from '@/registry/radix/ui/avatar'

const AvatarIconDemo = () => {
  return (
    <Avatar className='after:border-indigo-500/10'>
      <AvatarFallback className='bg-indigo-500/10 text-indigo-500'>
        <IconPlaceholder
          lucide='HomeIcon'
          tabler='IconHome'
          hugeicons='Home03Icon'
          phosphor='HouseIcon'
          remixicon='RiHome4Line'
          className='size-4'
        />
      </AvatarFallback>
    </Avatar>
  )
}

export default AvatarIconDemo
