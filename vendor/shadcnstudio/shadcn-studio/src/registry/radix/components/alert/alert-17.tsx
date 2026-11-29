import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Alert, AlertDescription, AlertTitle } from '@/registry/radix/ui/alert'

const AlertDescriptionDemo = () => {
  return (
    <Alert>
      <IconPlaceholder
        lucide='CircleAlertIcon'
        tabler='IconExclamationCircle'
        hugeicons='AlertCircleIcon'
        phosphor='WarningCircleIcon'
        remixicon='RiErrorWarningLine'
      />
      <AlertTitle>Creating your account</AlertTitle>
      <AlertDescription>Fill in your details to get started.</AlertDescription>
    </Alert>
  )
}

export default AlertDescriptionDemo
