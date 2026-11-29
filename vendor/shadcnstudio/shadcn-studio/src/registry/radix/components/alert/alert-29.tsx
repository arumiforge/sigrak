import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Alert, AlertDescription, AlertTitle } from '@/registry/radix/ui/alert'

const AlertSolidInfoDemo = () => {
  return (
    <Alert className='border-none bg-sky-600 text-white dark:bg-sky-400'>
      <IconPlaceholder
        lucide='CircleAlertIcon'
        tabler='IconExclamationCircle'
        hugeicons='AlertCircleIcon'
        phosphor='WarningCircleIcon'
        remixicon='RiErrorWarningLine'
      />
      <AlertTitle>Your profile is visible</AlertTitle>
      <AlertDescription className='text-white/80'>Anyone can view your basic information.</AlertDescription>
    </Alert>
  )
}

export default AlertSolidInfoDemo
