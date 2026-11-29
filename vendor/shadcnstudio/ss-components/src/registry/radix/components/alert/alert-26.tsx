import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Alert, AlertDescription, AlertTitle } from '@/registry/radix/ui/alert'

const AlertSolidDemo = () => {
  return (
    <Alert className='bg-primary text-primary-foreground border-none'>
      <IconPlaceholder
        lucide='CircleAlertIcon'
        tabler='IconExclamationCircle'
        hugeicons='AlertCircleIcon'
        phosphor='WarningCircleIcon'
        remixicon='RiErrorWarningLine'
      />
      <AlertTitle>Editing your profile</AlertTitle>
      <AlertDescription className='text-primary-foreground/80'>
        Changes won&apos;t be saved until you click &quot;Update.&quot;
      </AlertDescription>
    </Alert>
  )
}

export default AlertSolidDemo
