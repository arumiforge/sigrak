import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'

import SimpleProfileDropdown from '@/components/shadcn-studio/blocks/dashboard-dropdown-10/simple-profile-dropdown'

const DropdownPage = () => {
  return (
    <div className='flex h-132 items-start justify-center p-8'>
      <SimpleProfileDropdown
        defaultOpen
        align='center'
        trigger={
          <button className='rounded-full'>
            <Avatar size='lg' className='cursor-pointer'>
              <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png' alt='John Doe' />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
          </button>
        }
      />
    </div>
  )
}

export default DropdownPage
