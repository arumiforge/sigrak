import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Alert, AlertTitle } from '@/registry/radix/ui/alert'

const AlertAttachedIconDemo = () => {
  return (
    <Alert className='flex items-stretch gap-0 p-0'>
      <div className='bg-destructive/10 text-destructive flex items-center rounded-l-lg border-r p-2'>
        <IconPlaceholder
          lucide='FileWarningIcon'
          tabler='IconFileAlert'
          hugeicons='FileExclamationPointIcon'
          phosphor='File'
          remixicon='RiFileWarningLine'
          className='size-4'
        />
      </div>
      <AlertTitle className='p-2'>This file contains virus!</AlertTitle>
    </Alert>
  )
}

export default AlertAttachedIconDemo
