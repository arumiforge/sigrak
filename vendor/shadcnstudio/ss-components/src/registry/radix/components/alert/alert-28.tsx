import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Alert, AlertDescription, AlertTitle } from '@/registry/radix/ui/alert'

const AlertSolidWarningDemo = () => {
  return (
    <Alert className='border-none bg-amber-600 text-white dark:bg-amber-400'>
      <IconPlaceholder
        lucide='CircleAlertIcon'
        tabler='IconExclamationCircle'
        hugeicons='AlertCircleIcon'
        phosphor='WarningCircleIcon'
        remixicon='RiErrorWarningLine'
      />
      <AlertTitle>Some details are missing</AlertTitle>
      <AlertDescription className='text-white/80'>Complete your profile to get the best experience.</AlertDescription>
    </Alert>
  )
}

export default AlertSolidWarningDemo
