import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Alert, AlertTitle } from '@/registry/radix/ui/alert'

const AlertDemo = () => {
  return (
    <Alert className='*:[svg]:row-span-1'>
      <IconPlaceholder
        lucide='CircleAlertIcon'
        tabler='IconExclamationCircle'
        hugeicons='AlertCircleIcon'
        phosphor='WarningCircleIcon'
        remixicon='RiErrorWarningLine'
      />
      <AlertTitle>New message!</AlertTitle>
    </Alert>
  )
}

export default AlertDemo
