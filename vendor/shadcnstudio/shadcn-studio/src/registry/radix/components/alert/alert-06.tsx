import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Alert, AlertTitle } from '@/registry/radix/ui/alert'
import { Avatar, AvatarFallback } from '@/registry/radix/ui/avatar'

const AlertFocusedIconDemo = () => {
  return (
    <Alert className='grid-cols-[auto_1fr] items-center gap-x-2'>
      <Avatar size='sm' className='row-span-1 rounded-sm'>
        <AvatarFallback className='bg-destructive dark:bg-destructive/60 rounded-sm text-white'>
          <IconPlaceholder
            lucide='FileWarningIcon'
            tabler='IconFileAlert'
            hugeicons='FileExclamationPointIcon'
            phosphor='File'
            remixicon='RiFileWarningLine'
            className='size-3.5'
          />
        </AvatarFallback>
      </Avatar>
      <AlertTitle>This file contains virus!</AlertTitle>
    </Alert>
  )
}

export default AlertFocusedIconDemo
