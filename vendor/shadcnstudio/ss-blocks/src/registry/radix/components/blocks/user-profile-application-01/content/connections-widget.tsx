// Type Imports
import type { ConnectionWidgetItem } from '@/components/shadcn-studio/blocks/user-profile-application-01/user-profile-application-01'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Utils Imports
import { cn } from '@/lib/utils'

type ConnectionsWidgetProps = {
  actions: string[]
  items: ConnectionWidgetItem[]
  className?: string
}

const ConnectionsWidget = ({ actions, items, className }: ConnectionsWidgetProps) => {
  return (
    <Card className={cn(className)}>
      <CardHeader className='flex items-center justify-between'>
        <span className='text-lg font-medium'>Connections</span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant='ghost' size='icon' className='text-muted-foreground size-6 rounded-full'>
              <IconPlaceholder
                lucide='EllipsisVerticalIcon'
                tabler='IconDotsVertical'
                hugeicons='EllipsisVertical'
                phosphor='DotsThreeVerticalIcon'
                remixicon='RiMore2Line'
              />
              <span className='sr-only'>Menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-32'>
            <DropdownMenuGroup>
              {actions.map((item, index) => (
                <DropdownMenuItem key={index}>{item}</DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className='flex flex-1 flex-col justify-between gap-4'>
        {items.map(connection => (
          <div key={connection.id} className='flex items-center justify-between gap-2'>
            <div className='flex items-center justify-between gap-4'>
              <Avatar size='lg'>
                {connection.avatar ? <AvatarImage src={connection.avatar} alt={connection.name} /> : null}
                <AvatarFallback>{connection.initials}</AvatarFallback>
              </Avatar>
              <div className='flex flex-col gap-0.5'>
                <span className='text-base font-medium'>{connection.name}</span>
                <span className='text-muted-foreground text-sm'>{connection.totalConnections}</span>
              </div>
            </div>
            <Button size='icon' variant={connection.isConnected ? 'default' : 'outline'}>
              {connection.isConnected ? (
                <IconPlaceholder
                  lucide='UserRoundCheckIcon'
                  tabler='IconUserCheck'
                  hugeicons='UserCheck01Icon'
                  phosphor='UserCheckIcon'
                  remixicon='RiUserFollowLine'
                />
              ) : (
                <IconPlaceholder
                  lucide='UserIcon'
                  tabler='IconUser'
                  hugeicons='User02Icon'
                  phosphor='UserIcon'
                  remixicon='RiUserLine'
                />
              )}
            </Button>
          </div>
        ))}
      </CardContent>
      <CardContent>
        <Button variant='outline' className='w-full'>
          View All Connections
        </Button>
      </CardContent>
    </Card>
  )
}

export default ConnectionsWidget
