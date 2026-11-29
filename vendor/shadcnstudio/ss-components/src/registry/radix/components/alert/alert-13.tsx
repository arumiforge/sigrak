import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Alert, AlertAction, AlertTitle } from '@/registry/radix/ui/alert'
import { Button } from '@/registry/radix/ui/button'

const AlertWithActionDemo = () => {
  return (
    <Alert className='*:[svg]:row-span-1'>
      <IconPlaceholder
        lucide='CircleAlertIcon'
        tabler='IconExclamationCircle'
        hugeicons='AlertCircleIcon'
        phosphor='WarningCircleIcon'
        remixicon='RiErrorWarningLine'
      />
      <AlertTitle className='flex-1'>New message!</AlertTitle>
      <AlertAction className='top-1/2 -translate-y-1/2'>
        <Button variant='outline' size='xs' className='cursor-pointer'>
          Open
        </Button>
      </AlertAction>
    </Alert>
  )
}

export default AlertWithActionDemo
